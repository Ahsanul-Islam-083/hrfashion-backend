export interface OpenAIMessage {
    role: "system" | "user" | "assistant" | "tool";
    content: string | null;
    tool_calls?: any[];
    tool_call_id?: string;
}
export declare function askAI(systemPrompt: string, history: OpenAIMessage[], useTools?: boolean): Promise<any>;
//# sourceMappingURL=ai.d.ts.map