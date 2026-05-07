import { createMockChatResponse } from "./mockProvider";
import { sanitizeAiError } from "./safety";
import type {
  AiChatRequest,
  AiChatResponse,
  AiClientRequestOptions,
  AiConfigRequest,
  AiProviderName,
  AiStatusResponse,
  AiTestResponse,
} from "./types";

const providerStorageKey = "qiaogou_ai_provider";
const defaultTimeoutMs = 30000;

function isProviderName(value: unknown): value is AiProviderName {
  return value === "mock" || value === "openai-compatible" || value === "anthropic-compatible";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function buildMockStatus(error?: string): AiStatusResponse {
  return {
    currentProvider: "mock",
    availableProviders: ["mock", "openai-compatible", "anthropic-compatible"],
    runtimeMode: "local",
    configReadonly: false,
    openaiCompatible: {
      configured: false,
      baseUrl: "https://api.openai.com/v1",
      model: "",
      maskedApiKey: "",
    },
    anthropic: {
      configured: false,
      baseUrl: "https://api.anthropic.com",
      model: "",
      version: "2023-06-01",
      maskedApiKey: "",
    },
    lastCall: error
      ? {
          success: false,
          provider: "mock",
          fallbackUsed: true,
          time: new Date().toISOString(),
          message: error,
        }
      : null,
  };
}

function readString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function readBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function readModel(models: unknown, provider: AiProviderName, fallback = "") {
  if (!isRecord(models)) {
    return fallback;
  }

  return readString(models[provider], fallback);
}

function normalizeAiStatus(value: unknown, error?: string): AiStatusResponse {
  const fallback = buildMockStatus(error);

  if (!isRecord(value)) {
    return fallback;
  }

  const runtimeMode = value.runtimeMode === "vercel" ? "vercel" : "local";
  const currentProvider = isProviderName(value.currentProvider)
    ? value.currentProvider
    : isProviderName(value.defaultProvider)
      ? value.defaultProvider
      : "mock";
  const availableProviders = Array.isArray(value.availableProviders)
    ? value.availableProviders.filter(isProviderName)
    : fallback.availableProviders;
  const openaiCompatible = isRecord(value.openaiCompatible) ? value.openaiCompatible : {};
  const anthropic = isRecord(value.anthropic) ? value.anthropic : {};
  const lastCall = isRecord(value.lastCall)
    ? {
        success: readBoolean(value.lastCall.success),
        provider: isProviderName(value.lastCall.provider) ? value.lastCall.provider : "mock",
        fallbackUsed: readBoolean(value.lastCall.fallbackUsed),
        time: readString(value.lastCall.time, new Date().toISOString()),
        message: readString(value.lastCall.message),
      }
    : fallback.lastCall;

  return {
    currentProvider,
    availableProviders: availableProviders.length ? availableProviders : fallback.availableProviders,
    runtimeMode,
    configReadonly: readBoolean(value.configReadonly, runtimeMode === "vercel"),
    forceMock: readBoolean(value.forceMock),
    openaiCompatible: {
      configured: readBoolean(openaiCompatible.configured, readBoolean(value.openaiCompatibleConfigured)),
      baseUrl: readString(openaiCompatible.baseUrl, "https://api.openai.com/v1"),
      model: readString(openaiCompatible.model, readModel(value.models, "openai-compatible", "gpt-4o-mini")),
      maskedApiKey: readString(openaiCompatible.maskedApiKey),
    },
    anthropic: {
      configured: readBoolean(anthropic.configured, readBoolean(value.anthropicConfigured)),
      baseUrl: readString(anthropic.baseUrl, "https://api.anthropic.com"),
      model: readString(anthropic.model, readModel(value.models, "anthropic-compatible")),
      version: readString(anthropic.version, "2023-06-01"),
      maskedApiKey: readString(anthropic.maskedApiKey),
    },
    lastCall,
  };
}

function makeAbortSignal(options?: AiClientRequestOptions) {
  const controller = new AbortController();
  const timeoutMs = options?.timeoutMs ?? defaultTimeoutMs;
  const timeout = window.setTimeout(() => controller.abort(new DOMException("timeout", "AbortError")), timeoutMs);

  const abortFromParent = () => {
    controller.abort(options?.signal?.reason);
  };

  if (options?.signal) {
    if (options.signal.aborted) {
      abortFromParent();
    } else {
      options.signal.addEventListener("abort", abortFromParent, { once: true });
    }
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      window.clearTimeout(timeout);
      options?.signal?.removeEventListener("abort", abortFromParent);
    },
  };
}

export function getSelectedAiProvider(): AiProviderName {
  if (typeof window === "undefined") {
    return "mock";
  }

  const saved = window.localStorage.getItem(providerStorageKey);
  return isProviderName(saved) ? saved : "mock";
}

export function hasStoredAiProvider() {
  if (typeof window === "undefined") {
    return false;
  }

  return isProviderName(window.localStorage.getItem(providerStorageKey));
}

export function setSelectedAiProvider(provider: AiProviderName) {
  window.localStorage.setItem(providerStorageKey, provider);
}

export async function getAiStatus(options?: AiClientRequestOptions): Promise<AiStatusResponse> {
  const { signal, cleanup } = makeAbortSignal(options);

  try {
    const response = await fetch("/api/ai/status", {
      method: "GET",
      headers: { accept: "application/json" },
      signal,
    });

    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }

    return normalizeAiStatus(await response.json());
  } catch {
    return buildMockStatus("服务端代理未启动");
  } finally {
    cleanup();
  }
}

export async function chatWithAi(request: AiChatRequest, options?: AiClientRequestOptions): Promise<AiChatResponse> {
  const provider = request.provider ?? getSelectedAiProvider();

  if (provider === "mock") {
    return createMockChatResponse({ ...request, provider: "mock" });
  }

  const { signal, cleanup } = makeAbortSignal(options);

  try {
    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ ...request, provider }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`chat ${response.status}`);
    }

    return (await response.json()) as AiChatResponse;
  } catch (error) {
    if (options?.signal?.aborted) {
      throw error;
    }

    const friendlyError = sanitizeAiError(error);
    return createMockChatResponse({ ...request, provider: "mock" }, friendlyError);
  } finally {
    cleanup();
  }
}

export async function testAiConnection(provider: AiProviderName, options?: AiClientRequestOptions, forceMock = false) {
  const { signal, cleanup } = makeAbortSignal(options);

  try {
    const response = await fetch("/api/ai/test", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ provider, forceMock }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`test ${response.status}`);
    }

    return (await response.json()) as AiTestResponse;
  } finally {
    cleanup();
  }
}

export async function saveAiConfig(config: AiConfigRequest, options?: AiClientRequestOptions) {
  const { signal, cleanup } = makeAbortSignal(options);

  try {
    const response = await fetch("/api/ai/config", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify(config),
      signal,
    });

    const data = (await response.json()) as AiStatusResponse | { message?: string };
    if (!response.ok) {
      throw new Error("message" in data && data.message ? data.message : `config ${response.status}`);
    }

    return normalizeAiStatus(data);
  } finally {
    cleanup();
  }
}

export async function resetAiConfig(options?: AiClientRequestOptions) {
  const { signal, cleanup } = makeAbortSignal(options);

  try {
    const response = await fetch("/api/ai/reset", {
      method: "POST",
      headers: { accept: "application/json" },
      signal,
    });

    if (!response.ok) {
      throw new Error(`reset ${response.status}`);
    }

    return normalizeAiStatus(await response.json());
  } finally {
    cleanup();
  }
}
