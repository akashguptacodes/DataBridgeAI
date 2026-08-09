from typing import TypedDict, Any, Optional

class GraphState(TypedDict):
    question: str
    tenant_id: str
    route: str
    needs_chart: bool
    chart_type: str
    chart_result: Optional[dict]
    database_result: Optional[Any]
    document_result: Optional[Any]
    final_context: dict
    final_answer: str
