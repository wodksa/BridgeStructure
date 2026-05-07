import {
  aiSafetyNote,
  chatWithAi,
  createMockTutorAnswer,
  findMockTopic,
  formatTutorAnswer,
  mockGenerateLearningReport,
  mockGenerateLearningSuggestion,
  mockGenerateQuiz,
  mockGenerateRepairAdvice,
  mockGenerateTeachingAdvice,
  type AiClientRequestOptions,
  type AiRuntimeMeta,
} from "./ai";
import type {
  GeneratedQuiz,
  AiLearningReportText,
  AiTeachingAdvice,
  LearningProgressInput,
  LearningSuggestion,
  LearningState,
  RepairAdvice,
  TutorAnswer,
  TutorContext,
  TutorLevel,
} from "../types";

function attachMeta<T extends object>(value: T, meta: AiRuntimeMeta): T {
  return {
    ...value,
    aiMeta: meta,
  };
}

function toMeta(response: { provider: AiRuntimeMeta["provider"]; model: string; fallbackUsed: boolean; error?: string }) {
  return {
    provider: response.provider,
    model: response.model,
    fallbackUsed: response.fallbackUsed,
    error: response.error,
  };
}

function getQuestionFromContent(content: string) {
  const trimmed = content.trim();
  return trimmed.length > 0 ? trimmed : "赵州桥结构";
}

function levelForAi(level?: TutorLevel) {
  return level ?? "middle";
}

function withInteractionTimeout(options?: AiClientRequestOptions): AiClientRequestOptions {
  return {
    ...options,
    timeoutMs: options?.timeoutMs ?? 30000,
  };
}

function tryParseQuiz(content: string, fallback: GeneratedQuiz): GeneratedQuiz {
  try {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");

    if (start < 0 || end < start) {
      return fallback;
    }

    const parsed = JSON.parse(content.slice(start, end + 1)) as Partial<GeneratedQuiz>;

    if (!parsed.question || !parsed.answer || !Array.isArray(parsed.options)) {
      return fallback;
    }

    return {
      topic: parsed.topic ?? fallback.topic,
      question: parsed.question,
      type: parsed.type === "multiple" || parsed.type === "judge" ? parsed.type : "single",
      options: parsed.options.map(String),
      answer: String(parsed.answer),
      analysis: parsed.analysis ?? fallback.analysis,
      knowledgeTags: Array.isArray(parsed.knowledgeTags) ? parsed.knowledgeTags.map(String) : fallback.knowledgeTags,
    };
  } catch {
    return fallback;
  }
}

export async function askTutor(
  question: string,
  context: TutorContext = {},
  options?: AiClientRequestOptions,
): Promise<TutorAnswer> {
  const mergedQuestion = [question, context.topic, context.lessonId].filter(Boolean).join(" ");
  const localAnswer = createMockTutorAnswer(mergedQuestion, levelForAi(context.level), context);
  const response = await chatWithAi(
    {
      scene: "tutor",
      topic: localAnswer.topicTitle,
      level: levelForAi(context.level),
      context,
      messages: [{ role: "user", content: getQuestionFromContent(question) }],
    },
    withInteractionTimeout(options),
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localAnswer, meta);
  }

  return attachMeta(
    {
      ...localAnswer,
      answer: response.content,
      analogy: "回答中已结合学生可理解的类比展开说明。",
      thinkingQuestion: localAnswer.thinkingQuestion,
      safetyNote: aiSafetyNote,
    },
    meta,
  );
}

export async function generateExplanation(
  topic: string,
  level: TutorLevel = "middle",
  options?: AiClientRequestOptions,
): Promise<TutorAnswer> {
  const localAnswer = createMockTutorAnswer(topic, level, { topic, level });
  const response = await chatWithAi(
    {
      scene: "explanation",
      topic,
      level,
      context: { topic },
      messages: [{ role: "user", content: `请围绕“${topic}”进行分层教学讲解。` }],
    },
    withInteractionTimeout(options),
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localAnswer, meta);
  }

  return attachMeta(
    {
      ...localAnswer,
      answer: response.content,
      analogy: "回答中已包含面向当前学习层级的类比说明。",
      safetyNote: aiSafetyNote,
    },
    meta,
  );
}

export async function generateQuiz(topic: string, options?: AiClientRequestOptions): Promise<GeneratedQuiz> {
  const localQuiz = mockGenerateQuiz(topic);
  const response = await chatWithAi(
    {
      scene: "quiz",
      topic,
      level: "middle",
      messages: [{ role: "user", content: `请围绕“${topic}”生成一道课堂小题。` }],
    },
    withInteractionTimeout(options),
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localQuiz, meta);
  }

  return attachMeta(tryParseQuiz(response.content, localQuiz), meta);
}

export async function generateLearningSuggestion(
  progress: number | LearningProgressInput = 0,
  options?: AiClientRequestOptions,
): Promise<LearningSuggestion> {
  const localSuggestion = mockGenerateLearningSuggestion(progress);
  const response = await chatWithAi(
    {
      scene: "learning-report",
      topic: "学习建议",
      level: "middle",
      context: typeof progress === "number" ? { progress } : progress,
      messages: [{ role: "user", content: "请根据学习进度和薄弱知识点生成复习建议。" }],
    },
    withInteractionTimeout(options),
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localSuggestion, meta);
  }

  return attachMeta(
    {
      ...localSuggestion,
      summary: response.content,
    },
    meta,
  );
}

export async function generateRepairAdvice(
  damageType: string,
  context?: Record<string, unknown>,
  options?: AiClientRequestOptions,
): Promise<RepairAdvice> {
  const localAdvice = mockGenerateRepairAdvice(damageType);
  const response = await chatWithAi(
    {
      scene: "repair",
      topic: damageType,
      level: "middle",
      context,
      messages: [{ role: "user", content: `请针对“${damageType}”生成古桥保护探究建议。` }],
    },
    withInteractionTimeout(options),
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localAdvice, meta);
  }

  return attachMeta(
    {
      ...localAdvice,
      advice: response.content,
    },
    meta,
  );
}

export async function generateLearningReport(
  state: LearningState,
  quizResult?: unknown,
  labResult?: unknown,
  options?: AiClientRequestOptions,
): Promise<AiLearningReportText> {
  const localReport = mockGenerateLearningReport(state);
  const response = await chatWithAi(
    {
      scene: "learning-report",
      topic: "我的学习记录",
      level: "middle",
      context: { learningState: state, quizResult, labResult },
      messages: [{ role: "user", content: "请生成学习优势、薄弱点、复习建议和鼓励评价。" }],
    },
    options,
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localReport, meta);
  }

  return attachMeta(
    {
      ...localReport,
      summary: response.content,
    },
    meta,
  );
}

export async function generateTeachingAdvice(
  classData?: unknown,
  options?: AiClientRequestOptions,
): Promise<AiTeachingAdvice> {
  const localAdvice = mockGenerateTeachingAdvice();
  const response = await chatWithAi(
    {
      scene: "teacher-suggestion",
      topic: "课堂教学建议",
      level: "expert",
      context: classData ? { classData } : undefined,
      messages: [{ role: "user", content: "请根据匿名学习数据生成下一轮课堂教学建议。" }],
    },
    options,
  );
  const meta = toMeta(response);

  if (response.provider === "mock" || response.fallbackUsed) {
    return attachMeta(localAdvice, meta);
  }

  return attachMeta(
    {
      ...localAdvice,
      reflection: response.content,
    },
    meta,
  );
}

export async function generateTeacherSuggestion(classData?: unknown, options?: AiClientRequestOptions) {
  return generateTeachingAdvice(classData, options);
}

export async function generateTeachingResource(
  type: string,
  context?: Record<string, unknown>,
  options?: AiClientRequestOptions,
) {
  const response = await chatWithAi(
    {
      scene: "teaching-resource",
      topic: "教学资源生成",
      resourceType: type,
      level: "expert",
      context,
      messages: [{ role: "user", content: `请生成“${type}”教学资源。` }],
    },
    options,
  );

  return {
    content: response.content,
    aiMeta: toMeta(response),
  };
}

export function getFallbackKnowledgeTags(topic: string) {
  return findMockTopic(topic).knowledgeTags;
}

export { formatTutorAnswer };
export type { TutorAnswer, TutorContext, TutorLevel };
