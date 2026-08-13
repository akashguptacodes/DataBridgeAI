import asyncio
from app.graph.state import GraphState
from app.graph.router import route_question

async def main():
    state = GraphState(
        question="List some resources to prepare for software quality analyst role",
        tenant_id="default"
    )
    result = await route_question(state)
    print(result)

if __name__ == "__main__":
    asyncio.run(main())
