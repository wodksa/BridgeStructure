export type AiProviderName = "mock" | "openai-compatible" | "anthropic-compatible";

export type AiChatScene =
  | "tutor"
  | "explanation"
  | "quiz"
  | "repair"
  | "learning-report"
  | "teacher-suggestion"
  | "teaching-resource";

export type AiLearningLevel = "primary" | "middle" | "college" | "expert" | "middle-school" | "college-general" | "engineering";

export type AiProviderConfig = {
  provider: AiProviderName;
  apiBaseUrl?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  enableStreaming?: boolean;
  timeoutMs?: number;
  anthropicVersion?: string;
};

export type AiMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type AiChatRequest = {
  provider?: AiProviderName;
  scene: AiChatScene;
  messages: AiMessage[];
  context?: Record<string, unknown> | string | null;
  level?: AiLearningLevel;
  topic?: string;
  resourceType?: string;
};

export type AiUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

export type AiChatResponse = {
  content: string;
  provider: AiProviderName;
  model: string;
  usage?: AiUsage;
  fallbackUsed: boolean;
  error?: string;
};

export type AiStatusResponse = {
  currentProvider: AiProviderName;
  availableProviders: AiProviderName[];
  runtimeMode?: "local" | "vercel";
  configReadonly?: boolean;
  forceMock?: boolean;
  openaiCompatible: {
    configured: boolean;
    baseUrl: string;
    model: string;
    maskedApiKey: string;
  };
  anthropic: {
    configured: boolean;
    baseUrl: string;
    model: string;
    version: string;
    maskedApiKey: string;
  };
  lastCall: {
    success: boolean;
    provider: AiProviderName;
    fallbackUsed: boolean;
    time: string;
    message?: string;
  } | null;
};

export type AiRuntimeMeta = Pick<AiChatResponse, "provider" | "model" | "fallbackUsed" | "error">;

export type AiClientRequestOptions = {
  signal?: AbortSignal;
  timeoutMs?: number;
};

export type AiConfigRequest = {
  provider: AiProviderName;
  forceMock?: boolean;
  openaiCompatible?: {
    baseUrl?: string;
    model?: string;
    apiKey?: string;
  };
  anthropic?: {
    baseUrl?: string;
    model?: string;
    apiKey?: string;
    version?: string;
  };
};

export type AiTestResponse = {
  success: boolean;
  provider: AiProviderName;
  model: string;
  reply: string;
  fallbackUsed: boolean;
  message: string;
};
