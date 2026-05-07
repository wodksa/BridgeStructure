import { resetAiConfig } from "../../server/aiProxy.js";
import { methodNotAllowed, setNoStore, type ApiRequest, type ApiResponse } from "../../server/vercelApi.js";

export default function handler(request: ApiRequest, response: ApiResponse) {
  setNoStore(response);

  if (request.method !== "POST") {
    methodNotAllowed(response, ["POST"]);
    return;
  }

  response.status(200).json(resetAiConfig());
}
