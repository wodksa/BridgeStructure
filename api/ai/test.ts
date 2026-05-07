import { testAiConnection } from "../../server/aiProxy.js";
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

  const body = await readJsonRequest<AiConfigRequest>(request);
  response.status(200).json(await testAiConnection(body));
}
