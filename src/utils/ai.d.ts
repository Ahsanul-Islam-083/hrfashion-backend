import { type Part } from "@google/genai";
export interface OpenAIMessage {
    role: "system" | "user" | "assistant" | "tool";
    content: string | null;
    tool_calls?: ToolCall[];
    tool_call_id?: string;
    geminiParts?: Part[];
}
interface ToolCall {
    id: string;
    type: "function";
    function: {
        name: string;
        arguments: string;
        thoughtSignature?: string;
    };
}
interface AIResponse {
    role: "assistant";
    content: string;
    tool_calls?: ToolCall[];
    geminiParts?: Part[];
}
export declare function askAI(systemPrompt: string, history: OpenAIMessage[], useTools?: boolean): Promise<AIResponse>;
export {};
//# sourceMappingURL=ai.d.ts.map