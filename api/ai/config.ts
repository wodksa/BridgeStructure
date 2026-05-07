import { getAiStatus, updateAiConfig } from "../../server/aiProxy.js";
import { methodNotAllowed, readJsonRequest, setNoStore, type ApiRequest, type ApiResponse } from "../../server/vercelApi.js";
import type { AiConfigRequest } from "../../src/services/ai/types.js";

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
    response.status(200).json(updateAiConfig((await readJsonRequest<AiConfigRequest>(request)) as AiConfigRequest));
  } catch (error) {
    response.status(400).json({
      ...getAiStatus(),
      message: error instanceof Error ? error.message : "AI 配置保存失败，请检查 Provider、Base URL、Model 和 API Key。",
    });
  }
}
