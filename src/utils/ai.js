const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const tools = [
    {
        type: "function",
        function: {
            name: "searchProducts",
            description: "Search HR Fashion's product catalog by keyword, category, and/or max price.",
            parameters: {
                type: "object",
                properties: {
                    query: { type: "string", description: "Keyword to search in product titles" },
                    category: { type: "string", description: "Product category to filter by" },
                    maxPrice: { type: "number", description: "Maximum price filter" },
                },
            },
        }
    },
    {
        type: "function",
        function: {
            name: "searchJobs",
            description: "Search HR Fashion's open job listings by department and/or job type.",
            parameters: {
                type: "object",
                properties: {
                    department: { type: "string", description: "Department name" },
                    type: { type: "string", description: "Job type: full-time, part-time, internship, contract" },
                },
            },
        }
    },
    {
        type: "function",
        function: {
            name: "getServices",
            description: "Get the list of HR Fashion's manufacturing/business services (private label, bulk orders, sourcing, etc).",
            parameters: { type: "object", properties: {} },
        }
    },
];
export async function askAI(systemPrompt, history, useTools = true) {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey)
        throw new Error("Missing AI_API_KEY");
    const messages = [
        { role: "system", content: systemPrompt },
        ...history,
    ];
    const payload = {
        // model: "llama-3.3-70b-versatile",
        model: "openai/gpt-oss-20b",
        messages,
    };
    if (useTools)
        payload.tools = tools;
    const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Groq API error: ${res.status} ${errText}`);
    }
    const data = await res.json();
    return data?.choices?.[0]?.message;
}
//# sourceMappingURL=ai.js.map