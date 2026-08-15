import os
import json
from langgraph.graph import StateGraph, END
from app.graph.state import GraphState
from app.graph.router import route_question
from app.graph.llm import llm_client, GEMINI_MODEL
from app.mcp.client import run_mcp_tool

# Construct paths to MCP Servers
base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
db_server_path = os.path.join(base_dir, "mcp", "database_server.py")
doc_server_path = os.path.join(base_dir, "mcp", "document_server.py")
chart_server_path = os.path.join(base_dir, "mcp", "chart_server.py")

async def fetch_database(state: GraphState) -> GraphState:
    """Connects to DB MCP, generates dynamic SQL, validates it, and executes."""
    try:
        user_id = state.get('user_id', 'default')
        tables_str = await run_mcp_tool(db_server_path, "list_tables", {"user_id": user_id})
        
        # Try to parse tables_str as JSON to get the table names
        try:
            tables_list = json.loads(tables_str)
            schemas = []
            for t in tables_list[:5]: # Limit to first 5 to avoid token bloat
                t_name = t.get("table_name") or t.get("collection") or (t[0] if isinstance(t, list) else str(t))
                schema_str = await run_mcp_tool(db_server_path, "describe_table", {"user_id": user_id, "table_name": t_name})
                schemas.append(f"Table/Collection '{t_name}' schema: {schema_str}")
            tables_res = "\n".join(schemas)
        except Exception:
            tables_res = tables_str # Fallback if parsing fails

        prompt_instructions = await run_mcp_tool(db_server_path, "get_prompt_instructions", {"user_id": user_id})
        
        sql_prompt = f"""
        Given the following tables/collections available in the database:
        {tables_res}
        
        Answer the user's question: "{state.get('question')}"
        
        {prompt_instructions}
        """
        
        response = llm_client.chat.completions.create(
            model=GEMINI_MODEL,
            messages=[{"role": "user", "content": sql_prompt}]
        )
        
        sql = response.choices[0].message.content.strip()
        sql = sql.replace('```sql', '').replace('```json', '').replace('```', '').strip()
        
        res = await run_mcp_tool(db_server_path, "execute_query", {"user_id": user_id, "sql": sql})
        state["database_result"] = {"query": sql, "result": res}
            
    except Exception as e:
        state["database_result"] = f"Database Error: {e}"
    return state

async def fetch_document(state: GraphState) -> GraphState:
    """Connects to Document RAG MCP Server and executes semantic search."""
    try:
        res = await run_mcp_tool(doc_server_path, "search_documents", {
            "user_id": state.get("user_id", "default"), 
            "query": state.get("question", ""),
            "top_k": 2
        })
        state["document_result"] = res
    except Exception as e:
        state["document_result"] = f"Document Error: {e}"
    return state

async def fetch_both(state: GraphState) -> GraphState:
    """Executes both MCP tools sequentially."""
    state = await fetch_database(state)
    state = await fetch_document(state)
    return state

async def handle_unknown(state: GraphState) -> GraphState:
    """Handles unsupported queries."""
    state["database_result"] = None
    state["document_result"] = None
    return state

async def generate_chart_node(state: GraphState) -> GraphState:
    """Generates a chart using the Chart MCP Server if required."""
    db_res = state.get("database_result")
    doc_res = state.get("document_result")
    
    raw_context = ""
    if db_res and isinstance(db_res, dict) and "result" in db_res:
        raw_context += f"DATABASE CONTEXT:\n{db_res['result']}\n"
    if doc_res:
        raw_context += f"DOCUMENT CONTEXT:\n{doc_res}\n"
        
    if not raw_context.strip():
        state["chart_result"] = {"error": "No valid data to chart."}
        return state
        
    chart_prompt = f"""
    The user requested a chart. Extract the numerical/categorical data from the raw context and format it.
    
    USER QUESTION: {state.get("question")}
    
    RAW CONTEXT:
    {raw_context}
    
    Output a strict JSON object:
    {{
        "title": "A short, descriptive chart title",
        "data": [{{"col1": val1, "col2": val2}}, ...],
        "x_column": "col1",
        "y_column": "col2"
    }}
    If the RAW CONTEXT doesn't contain extractable chart data, return empty data.
    """
    
    try:
        response = llm_client.chat.completions.create(
            model=GEMINI_MODEL,
            messages=[{"role": "user", "content": chart_prompt}],
            response_format={"type": "json_object"}
        )
        
        parsed = json.loads(response.choices[0].message.content)
        data = parsed.get("data", [])
        
        if not data:
            state["chart_result"] = {"error": "No data extracted for chart."}
            return state
            
        try:
            chart_type = state.get("chart_type")
            if not chart_type:
                chart_type = "bar" # Default fallback
                
            res = await run_mcp_tool(chart_server_path, "generate_chart", {
                "chart_type": chart_type,
                "title": parsed.get("title", "Chart"),
                "data": data,
                "x_column": parsed.get("x_column"),
                "y_column": parsed.get("y_column")
            })
            
            # Save raw TextContent representation
            state["chart_result"] = {"mcp_output": str(res)}
            
        except Exception as inner_e:
            state["chart_result"] = {"error": f"Chart Tool Error: {inner_e}"}
            
    except Exception as e:
        state["chart_result"] = {"error": f"Chart Data Extraction Error: {e}"}
        
    return state

async def generate_final_answer(state: GraphState) -> GraphState:
    """Takes all context and uses Gemini to synthesize a natural language response."""
    question = state.get("question", "")
    route = state.get("route", "UNKNOWN")
    db_res = state.get("database_result")
    doc_res = state.get("document_result")
    chart_res = state.get("chart_result")
    
    if route == "UNKNOWN":
        state["final_answer"] = "I'm sorry, I don't have the necessary tools to answer that question."
        return state
        
    prompt = f"""
    You are an expert Enterprise AI Copilot answering a user's question.
    Answer the question using ONLY the provided context below.
    
    RULES:
    - Do not invent information.
    - If the information is insufficient, say so.
    - Keep the answer concise and useful unless the user asks for detailed steps.
    - If a chart was generated, mention it and describe what it shows!
    - IMPORTANT: If the DATABASE CONTEXT contains an error (SQL, MongoDB, connection, etc.), you MUST output the EXACT raw error message to the user so they can debug it. Do not apologize or hide the technical error.
    - If the user explicitly asks to see the steps or procedure, you MUST include the exact query (SQL or JSON) that was executed, and a summary of the raw data returned.
    
    USER QUESTION: {question}
    
    DATABASE CONTEXT:
    {db_res}
    
    DOCUMENT CONTEXT:
    {doc_res}
    
    CHART GENERATION CONTEXT:
    {chart_res}
    """
    
    try:
        response = llm_client.chat.completions.create(
            model=GEMINI_MODEL,
            messages=[{"role": "user", "content": prompt}]
        )
        state["final_answer"] = response.choices[0].message.content.strip()
    except Exception as e:
        state["final_answer"] = f"Error generating final answer: {e}"
        
    return state

def determine_data_node(state: GraphState) -> str:
    """First routing edge to data sources."""
    route = state.get("route", "UNKNOWN")
    if route == "DATABASE":
        return "database_node"
    elif route == "DOCUMENT":
        return "document_node"
    elif route == "BOTH":
        return "both_node"
    else:
        return "unknown_node"

def determine_chart_node(state: GraphState) -> str:
    """Second routing edge to determine if charting is needed."""
    if state.get("needs_chart"):
        return "chart_node"
    return "final_answer_node"

def build_graph():
    """Builds and compiles the LangGraph workflow."""
    workflow = StateGraph(GraphState)
    
    # Nodes
    workflow.add_node("router", route_question)
    workflow.add_node("database_node", fetch_database)
    workflow.add_node("document_node", fetch_document)
    workflow.add_node("both_node", fetch_both)
    workflow.add_node("unknown_node", handle_unknown)
    workflow.add_node("chart_node", generate_chart_node)
    workflow.add_node("final_answer_node", generate_final_answer)
    
    workflow.set_entry_point("router")
    
    # Conditional edge to data sources
    workflow.add_conditional_edges(
        "router",
        determine_data_node,
        {
            "database_node": "database_node",
            "document_node": "document_node",
            "both_node": "both_node",
            "unknown_node": "unknown_node"
        }
    )
    
    # Conditional edge to charting
    workflow.add_conditional_edges(
        "database_node",
        determine_chart_node,
        {"chart_node": "chart_node", "final_answer_node": "final_answer_node"}
    )
    workflow.add_conditional_edges(
        "both_node",
        determine_chart_node,
        {"chart_node": "chart_node", "final_answer_node": "final_answer_node"}
    )
    workflow.add_conditional_edges(
        "document_node",
        determine_chart_node,
        {"chart_node": "chart_node", "final_answer_node": "final_answer_node"}
    )
    workflow.add_conditional_edges(
        "unknown_node",
        determine_chart_node,
        {"chart_node": "chart_node", "final_answer_node": "final_answer_node"}
    )
    
    # Chart node always goes to final answer
    workflow.add_edge("chart_node", "final_answer_node")
    workflow.add_edge("final_answer_node", END)
    
    return workflow.compile()

compiled_graph = build_graph()
