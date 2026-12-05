import { GoogleGenAI } from "@google/genai";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
const AI_TIMEOUT_MS = 30_000;
const tools = [
    { type: "function", function: { name: "searchProducts", description: "Search HR Fashion's product catalog by keyword, category, and/or max price.", parameters: { type: "object", properties: { query: { type: "string", description: "Keyword to search in product titles" }, category: { type: "string", description: "Product category to filter by" }, maxPrice: { type: "number", description: "Maximum price filter" } } } } },
    { type: "function", function: { name: "searchJobs", description: "Search HR Fashion's open job listings by department and/or job type.", parameters: { type: "object", properties: { department: { type: "string", description: "Department name" }, type: { type: "string", description: "Job type: full-time, part-time, internship, contract" } } } } },
    { type: "function", function: { name: "getServices", description: "Get the list of HR Fashion's manufacturing/business services (private label, bulk orders, sourcing, etc).", parameters: { type: "object", properties: {} } } },
];
class AIProviderError extends Error {
    status;
    constructor(message, status) {
        super(message);
        this.status = status;
        this.name = "AIProviderError";
    }
}
const withTimeout = async (operation) => {
    let timeoutId;
    try {
        return await Promise.race([
            operation,
            new Promise((_, reject) => { timeoutId = setTimeout(() => reject(new AIProviderError("AI provider request timed out")), AI_TIMEOUT_MS); }),
        ]);
    }
    finally {
        if (timeoutId)
            clearTimeout(timeoutId);
    }
};
const getConfig = () => {
    const apiKey = process.env.AI_API_KEY?.trim();
    if (!apiKey)
        throw new AIProviderError("AI service is not configured");
    return { apiKey, model: process.env.AI_MODEL?.trim() || DEFAULT_GEMINI_MODEL };
};
const isGeminiModel = (model) => model.startsWith("gemini-");
const getProviderErrorDetails = (error, apiKey) => {
    const record = typeof error === "object" && error !== null ? error : {};
    const rawStatus = record.status ?? record.code;
    const status = typeof rawStatus === "number" ? rawStatus : undefined;
    const rawMessage = error instanceof Error ? error.message : "Unknown provider error";
    // Never allow a provider error to echo the configured credential into logs.
    const message = rawMessage.replaceAll(apiKey, "[redacted]").slice(0, 500);
    return { status, message };
};
const withProviderRetry = async (operation, apiKey) => {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await operation();
        }
        catch (error) {
            const { status } = getProviderErrorDetails(error, apiKey);
            const retryable = status === undefined || status === 429 || status >= 500;
            if (!retryable || attempt === maxAttempts)
                throw error;
            const delayMs = 500 * 2 ** (attempt - 1);
            console.warn(`Gemini temporary failure${status ? ` (${status})` : ""}; retrying in ${delayMs}ms`);
            await new Promise(resolve => setTimeout(resolve, delayMs));
        }
    }
    throw new AIProviderError("Gemini API request failed");
};
const safeParseJsonArgs = (raw) => {
    try {
        const parsed = JSON.parse(raw);
        return typeof parsed === "object" && parsed !== null ? parsed : {};
    }
    catch {
        return {};
    }
};
const toGeminiContents = (history) => {
    const toolNames = new Map();
    const contents = [];
    let pendingToolParts = [];
    const flushToolParts = () => {
        if (pendingToolParts.length > 0) {
            contents.push({ role: "user", parts: pendingToolParts });
            pendingToolParts = [];
        }
    };
    for (const message of history) {
        if (message.role === "system")
            continue;
        if (message.role === "tool") {
            const name = message.tool_call_id ? toolNames.get(message.tool_call_id) : undefined;
            if (!name)
                continue;
            let response = message.content;
            try {
                response = JSON.parse(message.content || "null");
            }
            catch { /* retain text response */ }
            pendingToolParts.push({ functionResponse: { name, response: { result: response } } });
            continue;
        }
        flushToolParts();
        if (message.role === "assistant" && message.tool_calls?.length) {
            message.tool_calls.forEach(call => toolNames.set(call.id, call.function.name));
            // Prefer verbatim Gemini candidate parts when available so thought parts and
            // thoughtSignature values on Part objects stay completely intact.
            if (message.geminiParts?.length) {
                contents.push({ role: "model", parts: message.geminiParts });
                continue;
            }
            contents.push({
                role: "model",
                parts: message.tool_calls.map(call => ({
                    functionCall: {
                        name: call.function.name,
                        args: safeParseJsonArgs(call.function.arguments),
                    },
                    ...(call.function.thoughtSignature ? { thoughtSignature: call.function.thoughtSignature } : {}),
                })),
            });
            continue;
        }
        contents.push({ role: message.role === "assistant" ? "model" : "user", parts: [{ text: message.content || "" }] });
    }
    flushToolParts();
    // Gemini generateContent rejects an empty contents array ("contents are required"),
    // which occurs when systemPrompt carries the full task with no prior chat turns.
    if (contents.length === 0) {
        contents.push({ role: "user", parts: [{ text: "Please follow the system instructions and provide your response." }] });
    }
    return contents;
};
const askGemini = async (apiKey, model, systemPrompt, history, useTools) => {
    const client = new GoogleGenAI({ apiKey });
    try {
        const response = await withProviderRetry(() => withTimeout(client.models.generateContent({
            model,
            contents: toGeminiContents(history),
            config: {
                systemInstruction: systemPrompt,
                ...(useTools ? { tools: [{ functionDeclarations: tools.map(tool => tool.function) }] } : {}),
            },
        })), apiKey);
        const candidateParts = response.candidates?.[0]?.content?.parts || [];
        const functionCallParts = candidateParts.filter(part => Boolean(part.functionCall));
        const toolCalls = (response.functionCalls || []).map((call, index) => ({
            id: `gemini-${Date.now()}-${index}`,
            type: "function",
            function: {
                name: call.name || "unknown",
                arguments: JSON.stringify(call.args || {}),
                ...(functionCallParts[index]?.thoughtSignature ? { thoughtSignature: functionCallParts[index].thoughtSignature } : {}),
            },
        }));
        // Accessing `response.text` when Gemini returned only a function call emits an SDK warning.
        if (toolCalls.length) {
            return {
                role: "assistant",
                content: "",
                tool_calls: toolCalls,
                ...(candidateParts.length ? { geminiParts: candidateParts } : {}),
            };
        }
        const content = response.text?.trim() || "";
        if (!content)
            throw new AIProviderError("Gemini returned an empty response");
        return { role: "assistant", content };
    }
    catch (error) {
        if (error instanceof AIProviderError)
            throw error;
        const { status, message } = getProviderErrorDetails(error, apiKey);
        const category = status === 401 || status === 403 ? "authentication failed" : status === 429 ? "rate limit exceeded" : "request failed";
        console.error(`Gemini ${category}${status ? ` (${status})` : ""}: ${message}`);
        throw new AIProviderError(`Gemini API ${category}`, status);
    }
};
const askGroq = async (apiKey, model, systemPrompt, history, useTools) => {
    const sanitizedHistory = history.map(({ geminiParts: _geminiParts, tool_calls, ...rest }) => ({
        ...rest,
        ...(tool_calls ? {
            tool_calls: tool_calls.map(call => ({
                id: call.id,
                type: call.type,
                function: { name: call.function.name, arguments: call.function.arguments },
            })),
        } : {}),
    }));
    const payload = { model, messages: [{ role: "system", content: systemPrompt }, ...sanitizedHistory], ...(useTools ? { tools } : {}) };
    let response;
    try {
        response = await withTimeout(fetch(GROQ_API_URL, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` }, body: JSON.stringify(payload) }));
    }
    catch (error) {
        if (error instanceof AIProviderError)
            throw error;
        console.error("Groq request failed");
        throw new AIProviderError("Groq API request failed");
    }
    if (!response.ok) {
        const category = response.status === 401 || response.status === 403 ? "authentication failed" : response.status === 429 ? "rate limit exceeded" : "request failed";
        console.error(`Groq ${category} (${response.status})`);
        throw new AIProviderError(`Groq API ${category}`, response.status);
    }
    const data = await response.json();
    const message = data.choices?.[0]?.message;
    if (!message?.content && !message?.tool_calls?.length)
        throw new AIProviderError("Groq returned an empty response");
    return { role: "assistant", content: message.content || "", ...(message.tool_calls?.length ? { tool_calls: message.tool_calls } : {}) };
};
export async function askAI(systemPrompt, history, useTools = true) {
    if (!systemPrompt.trim())
        throw new AIProviderError("AI system prompt is required");
    const { apiKey, model } = getConfig();
    return isGeminiModel(model) ? askGemini(apiKey, model, systemPrompt, history, useTools) : askGroq(apiKey, model, systemPrompt, history, useTools);
}
//# sourceMappingURL=ai.js.map