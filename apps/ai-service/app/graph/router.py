import json
from app.graph.state import GraphState
from app.graph.llm import llm_client, GEMINI_MODEL

def route_question(state: GraphState) -> GraphState:
    """
    LLM-based router using Gemini. Returns route, needs_chart, and chart_type.
    """
    question = state.get("question", "")
    
    prompt = f"""
    You are an intelligent routing assistant for an enterprise copilot.
    Analyze the following user question and decide which data source is required and whether a chart is needed.
    
    SOURCES AVAILABLE:
    1. DATABASE: SQL database containing structured data like sales, revenue, user numbers, etc.
    2. DOCUMENT: Document repository containing unstructured text like policies, strategies, manuals.
    
    ROUTES:
    - If the user asks for sales numbers, user data, or structured metrics, output DATABASE.
    - If the user asks for policies, unstructured guidelines, or document contents, output DOCUMENT.
    - If the question requires comparing numbers (DATABASE) with strategy/policies (DOCUMENT), output BOTH.
    - If the question is completely unrelated (e.g. weather, capitals), output UNKNOWN.
    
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
        
        if route not in ["DATABASE", "DOCUMENT", "BOTH", "UNKNOWN"]:
            route = "UNKNOWN"
            
        state["route"] = route
        state["needs_chart"] = bool(parsed.get("needs_chart", False))
        state["chart_type"] = parsed.get("chart_type", "")
        
    except Exception as e:
        print(f"Router LLM Error: {e}")
        state["route"] = "UNKNOWN"
        state["needs_chart"] = False
        state["chart_type"] = ""
        
    return state
