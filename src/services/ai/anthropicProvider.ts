import { chatWithAi } from "./aiClient";
import type { AiChatRequest, AiChatResponse } from "./types";

export function callAnthropicCompatibleProvider(request: Omit<AiChatRequest, "provider">): Promise<AiChatResponse> {
  return chatWithAi({ ...request, provider: "anthropic-compatible" });
}
