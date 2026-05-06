import { chatWithAi } from "./aiClient";
import type { AiChatRequest, AiChatResponse } from "./types";

export function callOpenAiCompatibleProvider(request: Omit<AiChatRequest, "provider">): Promise<AiChatResponse> {
  return chatWithAi({ ...request, provider: "openai-compatible" });
}
