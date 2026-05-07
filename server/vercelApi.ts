import type { IncomingMessage, ServerResponse } from "node:http";

export type ApiRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

export type ApiResponse = ServerResponse & {
  status: (statusCode: number) => ApiResponse;
  json: (body: unknown) => void;
};

export function setNoStore(response: ApiResponse) {
  response.setHeader("cache-control", "no-store, max-age=0");
}

export function methodNotAllowed(response: ApiResponse, methods: string[]) {
  response.setHeader("allow", methods.join(", "));
  response.status(405).json({ message: "请求方法不支持。" });
}

export function readJsonBody<T extends object>(body: unknown): Partial<T> {
  if (!body) {
    return {};
  }

  if (typeof body === "string") {
    try {
      const parsed = JSON.parse(body) as unknown;
      return parsed && typeof parsed === "object" ? (parsed as Partial<T>) : {};
    } catch {
      return {};
    }
  }

  return typeof body === "object" ? (body as Partial<T>) : {};
}

export async function readJsonRequest<T extends object>(request: ApiRequest): Promise<Partial<T>> {
  if (request.body) {
    return readJsonBody<T>(request.body);
  }

  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return readJsonBody<T>(Buffer.concat(chunks).toString("utf8"));
}
