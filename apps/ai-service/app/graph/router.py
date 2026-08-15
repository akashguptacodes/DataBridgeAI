import json
import os
from app.graph.state import GraphState
from app.graph.llm import llm_client, GEMINI_MODEL
from app.mcp.client import run_mcp_tool

base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
db_server_path = os.path.join(base_dir, "mcp", "database_server.py")

async def route_question(state: GraphState) -> GraphState:
    """
    LLM-based router using Gemini. Returns route, needs_chart, and chart_type.
    """
    question = state.get("question", "")
    user_id = state.get("user_id", "default")
    
    try:
        tables_str = await run_mcp_tool(db_server_path, "list_tables", {"user_id": user_id})
        try:
            tables_list = json.loads(tables_str)
            table_names = [t.get("table_name") or t.get("collection") or (t[0] if isinstance(t, list) else str(t)) for t in tables_list]
            tables_context = ", ".join(table_names)
        except Exception:
            tables_context = str(tables_str)
    except Exception:
        tables_context = "Unknown"
        
    prompt = f"""
    You are an intelligent routing assistant for an enterprise copilot.
    Analyze the following user question and decide which data source is required and whether a chart is needed.
    
    SOURCES AVAILABLE:
    1. DATABASE: SQL/NoSQL database containing structured data.
       AVAILABLE TABLES/COLLECTIONS: {tables_context}
    2. DOCUMENT: Document repository containing unstructured text like policies, strategies, manuals.
    
    ROUTES:
    - If the user explicitly mentions a document, file, PDF, report, or profile, you MUST include DOCUMENT (either DOCUMENT or BOTH).
    - If the user asks about data that clearly matches one of the AVAILABLE TABLES/COLLECTIONS (e.g. sales, posts, users), output DATABASE.
    - If the user asks for policies, strategies, resources, roles, general knowledge, or document contents, output DOCUMENT.
    - If the question requires comparing structured numbers (DATABASE) with unstructured text/policies (DOCUMENT), output BOTH.
    - Default to DOCUMENT if you are unsure whether the answer might be in the knowledge base.
    - ONLY output UNKNOWN if the question is completely nonsensical or objectively unrelated to any possible company data (e.g., weather, capitals).
    
    CHART LOGIC:
    - If the user explicitly asks for a chart/graph (e.g., "bar chart", "plot"), set needs_chart to true.
    - If the user doesn't explicitly ask for a chart, set needs_chart to false.
    - If needs_chart is true, decide the chart_type ("bar", "line", or "pie") based on the request (e.g., trend=line, category=bar, part-to-whole=pie).
    
    OUTPUT FORMAT:
    You must output a strict JSON object with exactly three keys:
    {{
        "route": "DATABASE" | "DOCUMENT" | "BOTH" | "UNKNOWN",
        "needs_chart": true | false,
        "chart_type": "bar" | "line" | "pie" | ""
    }}
    
    USER QUESTION: "{question}"
    """
    
    try:
        response = llm_client.chat.completions.create(
            model=GEMINI_MODEL,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content
        parsed = json.loads(result_text)
        route = parsed.get("route", "UNKNOWN").upper()
        
        if "DOCUMENT" in route:
            route = "DOCUMENT"
        elif "DATABASE" in route or "DB" in route:
            route = "DATABASE"
        elif "BOTH" in route:
            route = "BOTH"
        else:
            route = "UNKNOWN"
            
        state["route"] = route
        state["needs_chart"] = bool(parsed.get("needs_chart", False))
        state["chart_type"] = parsed.get("chart_type", "")
        
    except Exception as e:
        print(f"Router LLM Error: {e}")
        state["route"] = "UNKNOWN"
        state["needs_chart"] = False
        state["chart_type"] = ""
        state["question"] = f"DEBUG: Router crashed with error: {str(e)} | Original question: {question}"
        
    return state
