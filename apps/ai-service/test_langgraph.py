import asyncio
from app.services.agent_service import agent_service

async def run_tests():
    tenant = "test-tenant-123"
    
    questions = [
        # TEST 1: DB only
        "What were our sales last month?",
        
        # TEST 2: DB + Chart (bar explicitly requested)
        "Show me monthly sales as a bar chart.",
        
        # TEST 3: DB + Chart (trend implied, LLM should pick line)
        "Plot the sales trend for the last six months.",
        
        # TEST 4: DOC only
        "What is our leave policy?",
        
        # TEST 5: BOTH + Chart
        "Compare sales with the strategy in our document and show the comparison as a chart."
    ]
    
    # Sleep to prevent Gemini Free-tier Rate limits (5 req/min)
    for q in questions:
        print("\n" + "=" * 60)
        print(f"QUESTION: {q}")
        print("=" * 60)
        
        res = await agent_service.run_agent(q, tenant)
        
        print(f"ROUTE SELECTED: {res['route']}")
        print(f"CHART INFO: {res.get('chart')}")
        print(f"FINAL ANSWER:\n{res['answer']}\n")
        
        # 15s delay to safely stay under the 5 RPM rate limit
        await asyncio.sleep(15)

if __name__ == "__main__":
    asyncio.run(run_tests())
