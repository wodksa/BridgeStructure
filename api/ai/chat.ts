import { handleAiChat } from "../../server/aiProxy.js";
import { methodNotAllowed, readJsonRequest, setNoStore, type ApiRequest, type ApiResponse } from "../../server/vercelApi.js";
import type { AiChatRequest } from "../../src/services/ai/types.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(request: ApiRequest, response: ApiResponse) {
  setNoStore(response);

  if (request.method !== "POST") {
    methodNotAllowed(response, ["POST"]);
    return;
  }

  try {
    const body = await readJsonRequest<AiChatRequest>(request);

    if (!body.scene || !Array.isArray(body.messages)) {
      response.status(400).json({
        content: "请求格式不完整，已切换为本地教学示例回复。",
        provider: "mock",
        model: "local-rule-knowledge-base",
        fallbackUsed: true,
        error: "请求格式不完整。",
      });
      return;
    }

    response.status(200).json(await handleAiChat(body as AiChatRequest));
  } catch {
    response.status(200).json({
      content: "AI 服务暂时不可用，已切换为本地教学示例回复。",
      provider: "mock",
      model: "local-rule-knowledge-base",
      fallbackUsed: true,
      error: "Vercel Functions 代理处理失败。",
    });
  }
}
