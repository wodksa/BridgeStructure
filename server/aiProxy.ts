import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createMockChatResponse } from "../src/services/ai/mockProvider.js";
import { buildPromptedMessages } from "../src/services/ai/promptTemplates.js";
import { sanitizeAiError } from "../src/services/ai/safety.js";
import type {
  AiChatRequest,
  AiChatResponse,
  AiConfigRequest,
  AiMessage,
  AiProviderName,
  AiStatusResponse,
  AiTestResponse,
  AiUsage,
} from "../src/services/ai/types.js";

type StoredProviderConfig = {
  baseUrl: string;
  model: string;
  apiKey?: string;
  version?: string;
};

type RuntimeAiConfig = {
  currentProvider: AiProviderName;
  forceMock?: boolean;
  openaiCompatible: StoredProviderConfig;
  anthropic: StoredProviderConfig;
  lastCall: AiStatusResponse["lastCall"];
};

type AnthropicContentPart = {
  type?: string;
  text?: string;
};

const dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(dirname, "..");
const runtimeConfigPath = path.join(projectRoot, "server", "config", "runtime-ai-config.json");
const providerNames: AiProviderName[] = ["mock", "openai-compatible", "anthropic-compatible"];
const defaultOpenAiBaseUrl = "https://api.openai.com/v1";
const defaultAnthropicBaseUrl = "https://api.anthropic.com";
const defaultAnthropicVersion = "2023-06-01";
const defaultTimeoutMs = 30000;

dotenv.config({ path: path.join(projectRoot, ".env") });
dotenv.config({ path: path.join(projectRoot, ".env.local"), override: true });

let runtimeConfig = loadInitialConfig();

function getRuntimeMode() {
  return process.env.VERCEL || process.env.VERCEL_ENV ? "vercel" : "local";
}

function isReadonlyRuntimeConfig() {
  return getRuntimeMode() === "vercel" || process.env.AI_CONFIG_READONLY === "true";
}

function trimTrailingSlash(value: string) {
  return value.trim().replace(/\/+$/, "");
}

function firstEnv(...names: string[]) {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) {
      return value;
    }
  }

  return "";
}

function readNumber(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function readProvider(value: unknown): AiProviderName | null {
  return providerNames.includes(value as AiProviderName) ? (value as AiProviderName) : null;
}

function readUrl(value: string, label: string) {
  const trimmed = trimTrailingSlash(value);
  try {
    const url = new URL(trimmed);
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("invalid protocol");
    }

    return trimmed;
  } catch {
    throw new Error(`${label} 必须是有效的 http 或 https URL。`);
  }
}

function maskApiKey(apiKey?: string) {
  if (!apiKey) {
    return "";
  }

  const suffix = apiKey.slice(-4);
  const prefixMatch = apiKey.match(/^[A-Za-z]+-/);
  const prefix = prefixMatch?.[0] ?? apiKey.slice(0, Math.min(3, apiKey.length));
  return `${prefix}****${suffix}`;
}

function selectConfiguredProvider(
  requestedProvider: AiProviderName,
  openaiCompatible: StoredProviderConfig,
  anthropic: StoredProviderConfig,
  forceMock = false,
) {
  if (forceMock && requestedProvider === "mock") {
    return "mock";
  }

  if (requestedProvider === "openai-compatible") {
    return openaiCompatible.apiKey ? "openai-compatible" : "mock";
  }

  if (requestedProvider === "anthropic-compatible") {
    return anthropic.apiKey ? "anthropic-compatible" : "mock";
  }

  if (openaiCompatible.apiKey) {
    return "openai-compatible";
  }

  if (anthropic.apiKey) {
    return "anthropic-compatible";
  }

  return "mock";
}

function buildEnvConfig(): RuntimeAiConfig {
  const requestedProvider = readProvider(process.env.AI_DEFAULT_PROVIDER) ?? "mock";
  const openaiCompatible: StoredProviderConfig = {
    apiKey:
      firstEnv("OPENAI_COMPATIBLE_API_KEY", "OPENAI_API_KEY", "OPENAI_KEY") ||
      undefined,
    baseUrl: trimTrailingSlash(
      firstEnv("OPENAI_COMPATIBLE_BASE_URL", "OPENAI_BASE_URL", "OPENAI_API_BASE_URL") || defaultOpenAiBaseUrl,
    ),
    model: firstEnv("OPENAI_COMPATIBLE_MODEL", "OPENAI_MODEL") || "gpt-4o-mini",
  };
  const anthropic: StoredProviderConfig = {
    apiKey:
      firstEnv("ANTHROPIC_API_KEY", "ANTHROPIC_COMPATIBLE_API_KEY", "CLAUDE_API_KEY") ||
      undefined,
    baseUrl: trimTrailingSlash(
      firstEnv("ANTHROPIC_BASE_URL", "ANTHROPIC_COMPATIBLE_BASE_URL", "ANTHROPIC_API_BASE_URL") ||
        defaultAnthropicBaseUrl,
    ),
    model: firstEnv("ANTHROPIC_MODEL", "ANTHROPIC_COMPATIBLE_MODEL", "CLAUDE_MODEL"),
    version: firstEnv("ANTHROPIC_VERSION", "ANTHROPIC_COMPATIBLE_VERSION") || defaultAnthropicVersion,
  };

  return {
    currentProvider: selectConfiguredProvider(
      requestedProvider,
      openaiCompatible,
      anthropic,
      process.env.AI_FORCE_MOCK === "true",
    ),
    forceMock: process.env.AI_FORCE_MOCK === "true",
    openaiCompatible,
    anthropic,
    lastCall: null,
  };
}

function resolveActiveProvider(config: RuntimeAiConfig, requestedProvider = config.currentProvider) {
  return selectConfiguredProvider(requestedProvider, config.openaiCompatible, config.anthropic, config.forceMock);
}

function normalizeStoredConfig(value: Partial<RuntimeAiConfig> | null): RuntimeAiConfig {
  const envConfig = buildEnvConfig();
  if (!value || typeof value !== "object") {
    return envConfig;
  }

  const normalized: RuntimeAiConfig = {
    currentProvider: readProvider(value.currentProvider) ?? envConfig.currentProvider,
    forceMock: value.forceMock ?? envConfig.forceMock,
    openaiCompatible: {
      ...envConfig.openaiCompatible,
      ...(value.openaiCompatible ?? {}),
      baseUrl: trimTrailingSlash(value.openaiCompatible?.baseUrl ?? envConfig.openaiCompatible.baseUrl),
      model: value.openaiCompatible?.model || envConfig.openaiCompatible.model,
      apiKey: value.openaiCompatible?.apiKey || envConfig.openaiCompatible.apiKey,
    },
    anthropic: {
      ...envConfig.anthropic,
      ...(value.anthropic ?? {}),
      baseUrl: trimTrailingSlash(value.anthropic?.baseUrl ?? envConfig.anthropic.baseUrl),
      model: value.anthropic?.model || envConfig.anthropic.model,
      apiKey: value.anthropic?.apiKey || envConfig.anthropic.apiKey,
      version: value.anthropic?.version || envConfig.anthropic.version || defaultAnthropicVersion,
    },
    lastCall: value.lastCall ?? null,
  };

  return {
    ...normalized,
    currentProvider: resolveActiveProvider(normalized),
  };
}

function loadInitialConfig(): RuntimeAiConfig {
  try {
    if (isReadonlyRuntimeConfig()) {
      return buildEnvConfig();
    }

    if (!fs.existsSync(runtimeConfigPath)) {
      return buildEnvConfig();
    }

    const raw = fs.readFileSync(runtimeConfigPath, "utf8");
    return normalizeStoredConfig(JSON.parse(raw) as Partial<RuntimeAiConfig>);
  } catch {
    return buildEnvConfig();
  }
}

function saveRuntimeConfig(config: RuntimeAiConfig) {
  runtimeConfig = config;

  if (isReadonlyRuntimeConfig()) {
    return;
  }

  fs.mkdirSync(path.dirname(runtimeConfigPath), { recursive: true });
  fs.writeFileSync(runtimeConfigPath, JSON.stringify(config, null, 2), "utf8");
}

function resetRuntimeConfig() {
  if (isReadonlyRuntimeConfig()) {
    runtimeConfig = buildEnvConfig();
    return runtimeConfig;
  }

  if (fs.existsSync(runtimeConfigPath)) {
    fs.unlinkSync(runtimeConfigPath);
  }
  runtimeConfig = buildEnvConfig();
  return runtimeConfig;
}

function getTimeoutSignal() {
  const timeoutMs = readNumber(process.env.AI_REQUEST_TIMEOUT_MS, defaultTimeoutMs);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("timeout")), timeoutMs);

  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer),
  };
}

function convertUsage(usage: Record<string, unknown> | undefined): AiUsage | undefined {
  if (!usage) {
    return undefined;
  }

  return {
    promptTokens: typeof usage.prompt_tokens === "number" ? usage.prompt_tokens : undefined,
    completionTokens: typeof usage.completion_tokens === "number" ? usage.completion_tokens : undefined,
    totalTokens: typeof usage.total_tokens === "number" ? usage.total_tokens : undefined,
  };
}

function markLastCall(success: boolean, provider: AiProviderName, fallbackUsed: boolean, message?: string) {
  runtimeConfig = {
    ...runtimeConfig,
    lastCall: {
      success,
      provider,
      fallbackUsed,
      time: new Date().toISOString(),
      message,
    },
  };
}

function fallbackToMock(request: AiChatRequest, provider: AiProviderName, error: unknown): AiChatResponse {
  const friendlyError = sanitizeAiError(error);
  markLastCall(false, provider, true, friendlyError);
  return createMockChatResponse({ ...request, provider: "mock" }, friendlyError);
}

async function callOpenAiCompatible(request: AiChatRequest, config: StoredProviderConfig): Promise<AiChatResponse> {
  if (!config.apiKey) {
    throw new Error("OpenAI-Compatible 未配置 API Key。");
  }

  const { signal, cleanup } = getTimeoutSignal();

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        messages: buildPromptedMessages(request),
        temperature: readNumber(process.env.AI_TEMPERATURE, 0.7),
        max_tokens: readNumber(process.env.AI_MAX_TOKENS, 1200),
        stream: false,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`OpenAI-Compatible 返回状态 ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: Record<string, unknown>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("OpenAI-Compatible 返回内容为空。");
    }

    return {
      content,
      provider: "openai-compatible",
      model: config.model,
      usage: convertUsage(data.usage),
      fallbackUsed: false,
    };
  } finally {
    cleanup();
  }
}

function splitAnthropicMessages(messages: AiMessage[]) {
  const system = messages
    .filter((message) => message.role === "system")
    .map((message) => message.content)
    .join("\n\n");
  const dialogue = messages
    .filter((message) => message.role !== "system")
    .map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content,
    }));

  return {
    system,
    messages: dialogue.length ? dialogue : [{ role: "user" as const, content: "请围绕当前课程主题给出教学化回答。" }],
  };
}

async function callAnthropicCompatible(request: AiChatRequest, config: StoredProviderConfig): Promise<AiChatResponse> {
  if (!config.apiKey) {
    throw new Error("Anthropic-Compatible 未配置 API Key。");
  }

  const anthropicMessages = splitAnthropicMessages(buildPromptedMessages(request));
  const { signal, cleanup } = getTimeoutSignal();

  try {
    const response = await fetch(`${config.baseUrl}/v1/messages`, {
      method: "POST",
      headers: {
        "x-api-key": config.apiKey,
        "anthropic-version": config.version ?? defaultAnthropicVersion,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: readNumber(process.env.AI_MAX_TOKENS, 1200),
        temperature: readNumber(process.env.AI_TEMPERATURE, 0.7),
        system: anthropicMessages.system,
        messages: anthropicMessages.messages,
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Anthropic-Compatible 返回状态 ${response.status}`);
    }

    const data = (await response.json()) as {
      content?: AnthropicContentPart[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const content = (data.content ?? [])
      .filter((part) => part.type === "text" && part.text)
      .map((part) => part.text)
      .join("\n")
      .trim();

    if (!content) {
      throw new Error("Anthropic-Compatible 返回内容为空。");
    }

    return {
      content,
      provider: "anthropic-compatible",
      model: config.model,
      usage: data.usage
        ? {
            promptTokens: data.usage.input_tokens,
            completionTokens: data.usage.output_tokens,
            totalTokens:
              typeof data.usage.input_tokens === "number" && typeof data.usage.output_tokens === "number"
                ? data.usage.input_tokens + data.usage.output_tokens
                : undefined,
          }
        : undefined,
      fallbackUsed: false,
    };
  } finally {
    cleanup();
  }
}

export function getAiStatus(): AiStatusResponse {
  return {
    currentProvider: resolveActiveProvider(runtimeConfig),
    availableProviders: providerNames,
    runtimeMode: getRuntimeMode(),
    configReadonly: isReadonlyRuntimeConfig(),
    forceMock: runtimeConfig.forceMock === true,
    openaiCompatible: {
      configured: Boolean(runtimeConfig.openaiCompatible.apiKey),
      baseUrl: runtimeConfig.openaiCompatible.baseUrl,
      model: runtimeConfig.openaiCompatible.model,
      maskedApiKey: maskApiKey(runtimeConfig.openaiCompatible.apiKey),
    },
    anthropic: {
      configured: Boolean(runtimeConfig.anthropic.apiKey),
      baseUrl: runtimeConfig.anthropic.baseUrl,
      model: runtimeConfig.anthropic.model,
      version: runtimeConfig.anthropic.version ?? defaultAnthropicVersion,
      maskedApiKey: maskApiKey(runtimeConfig.anthropic.apiKey),
    },
    lastCall: runtimeConfig.lastCall,
  };
}

export function updateAiConfig(request: AiConfigRequest) {
  const provider = readProvider(request.provider);
  if (!provider) {
    throw new Error("Provider 必须是 mock、openai-compatible 或 anthropic-compatible。");
  }

  if (isReadonlyRuntimeConfig() && (request.openaiCompatible?.apiKey?.trim() || request.anthropic?.apiKey?.trim())) {
    throw new Error("公网部署模式不接收浏览器提交的 API Key，请在 Vercel 环境变量中配置密钥。");
  }

  const nextConfig: RuntimeAiConfig = {
    ...runtimeConfig,
    currentProvider: provider,
    forceMock: provider === "mock" ? request.forceMock === true : false,
    openaiCompatible: { ...runtimeConfig.openaiCompatible },
    anthropic: { ...runtimeConfig.anthropic },
  };

  if (request.openaiCompatible) {
    if (request.openaiCompatible.baseUrl !== undefined) {
      nextConfig.openaiCompatible.baseUrl = readUrl(request.openaiCompatible.baseUrl, "OpenAI-Compatible Base URL");
    }
    if (request.openaiCompatible.model !== undefined) {
      nextConfig.openaiCompatible.model = request.openaiCompatible.model.trim();
    }
    if (request.openaiCompatible.apiKey?.trim()) {
      nextConfig.openaiCompatible.apiKey = request.openaiCompatible.apiKey.trim();
    }
  }

  if (request.anthropic) {
    if (request.anthropic.baseUrl !== undefined) {
      nextConfig.anthropic.baseUrl = readUrl(request.anthropic.baseUrl, "Anthropic-Compatible Base URL");
    }
    if (request.anthropic.model !== undefined) {
      nextConfig.anthropic.model = request.anthropic.model.trim();
    }
    if (request.anthropic.version !== undefined) {
      nextConfig.anthropic.version = request.anthropic.version.trim() || defaultAnthropicVersion;
    }
    if (request.anthropic.apiKey?.trim()) {
      nextConfig.anthropic.apiKey = request.anthropic.apiKey.trim();
    }
  }

  if (provider !== "mock" && !providerConfiguredWithConfig(provider, nextConfig)) {
    throw new Error(
      isReadonlyRuntimeConfig()
        ? "选择真实 Provider 时需要先在 Vercel 环境变量中配置 API Key。"
        : "选择真实 Provider 时需要先配置 API Key。",
    );
  }

  saveRuntimeConfig(nextConfig);
  return getAiStatus();
}

function providerConfiguredWithConfig(provider: AiProviderName, config: RuntimeAiConfig) {
  if (provider === "mock") {
    return true;
  }

  return provider === "openai-compatible" ? Boolean(config.openaiCompatible.apiKey) : Boolean(config.anthropic.apiKey);
}

export function resetAiConfig() {
  resetRuntimeConfig();
  return getAiStatus();
}

function parseTestRequest(value: unknown) {
  if (value && typeof value === "object") {
    const body = value as Partial<AiConfigRequest>;
    return {
      provider: readProvider(body.provider) ?? runtimeConfig.currentProvider,
      forceMock: body.forceMock === true,
    };
  }

  return {
    provider: readProvider(value) ?? runtimeConfig.currentProvider,
    forceMock: false,
  };
}

export async function testAiConnection(providerFromRequest?: unknown): Promise<AiTestResponse> {
  const testRequest = parseTestRequest(providerFromRequest);
  const provider =
    testRequest.forceMock && testRequest.provider === "mock"
      ? "mock"
      : resolveActiveProvider(runtimeConfig, testRequest.provider);

  if (provider === "mock") {
    const reply = "AI 连接成功";
    markLastCall(true, "mock", false, "当前使用本地模拟 AI。");
    return {
      success: true,
      provider: "mock",
      model: "local-rule-knowledge-base",
      reply,
      fallbackUsed: false,
      message: "当前使用本地模拟 AI。可在 AI 设置中配置真实模型服务。",
    };
  }

  try {
    const response = await handleAiChat({
      provider,
      scene: "tutor",
      topic: "AI连接测试",
      level: "middle",
      messages: [{ role: "user", content: "请只回复：AI 连接成功" }],
    });

    return {
      success: !response.fallbackUsed,
      provider: response.provider,
      model: response.model,
      reply: response.content,
      fallbackUsed: response.fallbackUsed,
      message: response.fallbackUsed
        ? "连接失败，系统将自动切换为本地教学示例回复。"
        : "连接成功，后续 AI 助教将优先使用真实模型。",
    };
  } catch {
    const fallback = createMockChatResponse(
      {
        provider: "mock",
        scene: "tutor",
        messages: [{ role: "user", content: "请只回复：AI 连接成功" }],
      },
      "连接失败，系统将自动切换为本地教学示例回复。",
    );
    markLastCall(false, provider, true, fallback.error);

    return {
      success: false,
      provider: "mock",
      model: fallback.model,
      reply: fallback.content,
      fallbackUsed: true,
      message: "连接失败，系统将自动切换为本地教学示例回复。",
    };
  }
}

export async function handleAiChat(request: AiChatRequest): Promise<AiChatResponse> {
  const provider = resolveActiveProvider(runtimeConfig, request.provider ?? runtimeConfig.currentProvider);

  if (provider === "mock") {
    const response = createMockChatResponse({ ...request, provider: "mock" });
    markLastCall(true, "mock", false, "本地模拟 AI 已返回。");
    return response;
  }

  try {
    if (provider === "openai-compatible") {
      const response = await callOpenAiCompatible(request, runtimeConfig.openaiCompatible);
      markLastCall(true, provider, false, "真实模型调用成功。");
      return response;
    }

    if (provider === "anthropic-compatible") {
      const response = await callAnthropicCompatible(request, runtimeConfig.anthropic);
      markLastCall(true, provider, false, "真实模型调用成功。");
      return response;
    }

    return createMockChatResponse({ ...request, provider: "mock" });
  } catch (error) {
    return fallbackToMock(request, provider, error);
  }
}
