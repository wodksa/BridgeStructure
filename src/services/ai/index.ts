export {
  chatWithAi,
  getAiStatus,
  getSelectedAiProvider,
  hasStoredAiProvider,
  resetAiConfig,
  saveAiConfig,
  setSelectedAiProvider,
  testAiConnection,
} from "./aiClient";
export { callAnthropicCompatibleProvider } from "./anthropicProvider";
export { callOpenAiCompatibleProvider } from "./openaiCompatibleProvider";
export {
  aiSafetyNote,
  createMockChatResponse,
  createMockTutorAnswer,
  findMockTopic,
  formatTutorAnswer,
  mockGenerateLearningReport,
  mockGenerateLearningSuggestion,
  mockGenerateQuiz,
  mockGenerateRepairAdvice,
  mockGenerateTeachingAdvice,
} from "./mockProvider";
export { buildPromptedMessages, getPublicBasePrompt, getSystemPrompt } from "./promptTemplates";
export { buildSafetyRefusal, sanitizeAiError, shouldBlockForSafety } from "./safety";
export type {
  AiChatRequest,
  AiChatResponse,
  AiChatScene,
  AiClientRequestOptions,
  AiConfigRequest,
  AiLearningLevel,
  AiMessage,
  AiProviderConfig,
  AiProviderName,
  AiRuntimeMeta,
  AiStatusResponse,
  AiTestResponse,
  AiUsage,
} from "./types";
