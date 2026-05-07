import { setNoStore, type ApiRequest, type ApiResponse } from "../server/vercelApi.js";

export default function handler(_request: ApiRequest, response: ApiResponse) {
  setNoStore(response);
  response.status(200).json({
    ok: true,
    service: "qiaogou-zhike",
    runtime: "vercel-functions",
  });
}
