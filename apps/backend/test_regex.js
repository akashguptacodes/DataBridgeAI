const mcp_output = `[TextContent(type='text', text='{"chart_type": "pie", "title": "Percentage of Real Estate Posts by City", "image_path": "D:\\\\DataBridgeAI\\\\apps\\\\ai-service\\\\temp\\\\charts\\\\c9b7e7a5d3f24b58b29f041de4529f5d.png"}', annotations=None)]`;

const match = mcp_output.match(/text='(\{.*?\})'/);
if (match && match[1]) {
    try {
        let jsonStr = match[1];
        console.log("String:", jsonStr);
        const parsed = JSON.parse(jsonStr);
        console.log("Parsed:", parsed);
    } catch (e) {
        console.error("Error:", e.message);
    }
}
