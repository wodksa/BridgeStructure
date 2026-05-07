import {
  Bot,
  BrainCircuit,
  CheckCircle2,
  Copy,
  Eraser,
  Lightbulb,
  MessageSquareText,
  Send,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { tutorLevelOptions, tutorQuickQuestions } from "../../data/aiTutorMock";
import {
  askTutor,
  formatTutorAnswer,
  generateExplanation,
  generateLearningSuggestion,
  generateQuiz,
  generateRepairAdvice,
  type TutorAnswer,
  type TutorContext,
  type TutorLevel,
} from "../../services/aiTutorService";
import type { AiRuntimeMeta } from "../../services/ai";
import { recordAiTutorQuestion } from "../../store/learningStore";
import AIGeneratingButton from "./AIGeneratingButton";
import AIProviderSettings from "./AIProviderSettings";
import AIOutputBox from "./AIOutputBox";
import MarkdownText from "./MarkdownText";

type AITutorPanelMode = "page" | "floating" | "embedded";

type AITutorPanelProps = {
  mode?: AITutorPanelMode;
  context?: TutorContext;
  defaultOpen?: boolean;
  className?: string;
};

type TutorMessage = {
  id: string;
  role: "student" | "assistant";
  text?: string;
  response?: TutorAnswer;
  tags?: string[];
  aiMeta?: AiRuntimeMeta;
};

type LoadingAction = "ask" | "explanation" | "quiz" | "suggestion" | "repair" | null;

const contextLabels: Record<NonNullable<TutorContext["source"]>, string> = {
  course: "课程学习页",
  structure: "3D结构拆解",
  force: "受力可视化实验",
  repair: "虚拟修复探究",
  "ai-page": "AI助教主页",
};

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getInitialMessage(context?: TutorContext): TutorMessage {
  const contextText = context?.topic ? `当前上下文：${context.topic}。` : "";

  return {
    id: "welcome",
    role: "assistant",
    text: `你好，我是桥构智课 AI 古桥助教。${contextText}你可以围绕赵州桥结构、敞肩拱、拱桥受力和古桥修复提问，我会先回答，再给类比和思考问题。`,
    tags: ["Mock/真实API可切换", "分层讲解", "教学辅助"],
  };
}

function getMessageText(message: TutorMessage) {
  if (message.response) {
    return formatTutorAnswer(message.response);
  }

  return message.text ?? "";
}

function AssistantMessage({ message, copied, onCopy }: { message: TutorMessage; copied: boolean; onCopy: () => void }) {
  const aiMeta = message.response?.aiMeta ?? message.aiMeta;

  return (
    <div className="w-full max-w-[min(100%,46rem)]">
      {message.response ? (
        <AIOutputBox
          tone="dark"
          maxHeightClassName="max-h-[300px]"
          className="ai-glow-message"
          title={<p className="text-xs font-semibold tracking-[0.16em] text-bronze-300">{message.response.topicTitle}</p>}
        >
          <div className="space-y-3">
            <MarkdownText text={message.response.answer} className="text-slate-200" />
            <div className="rounded-xl border border-jade-300/16 bg-jade-300/8 p-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-jade-300">
                <Lightbulb size={14} aria-hidden="true" />
                类比
              </p>
              <p className="mt-1 text-slate-300">{message.response.analogy}</p>
            </div>
            <div className="rounded-xl border border-bronze-300/16 bg-bronze-300/8 p-3">
              <p className="text-xs font-semibold text-bronze-300">思考问题</p>
              <p className="mt-1 text-slate-300">{message.response.thinkingQuestion}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {message.response.knowledgeTags.map((tag) => (
                <span key={tag} className="rounded-full bg-rice-100/10 px-2.5 py-1 text-xs text-rice-100">
                  {tag}
                </span>
              ))}
            </div>
            {message.response.recommendedRoute && message.response.recommendedAction ? (
              <Link to={message.response.recommendedRoute} className="btn-secondary w-fit px-3 py-2 text-xs">
                {message.response.recommendedAction}
              </Link>
            ) : null}
            <p className="flex gap-2 rounded-xl border border-rice-100/10 bg-ink-950/42 p-3 text-xs leading-6 text-slate-400">
              <CheckCircle2 className="mt-1 shrink-0 text-jade-300" size={14} aria-hidden="true" />
              {message.response.safetyNote}
            </p>
            {aiMeta ? (
              <p className="rounded-xl border border-rice-100/10 bg-rice-100/6 p-3 text-xs leading-6 text-slate-400">
                服务状态：{aiMeta.provider === "mock" ? "本地教学示例" : aiMeta.model}
                {aiMeta.fallbackUsed ? "，真实 API 暂不可用，已切换为本地教学示例回复。" : "，已由服务端代理安全返回。"}
              </p>
            ) : null}
          </div>
        </AIOutputBox>
      ) : (
        <AIOutputBox tone="dark" maxHeightClassName="max-h-[300px]" className="ai-glow-message">
          <div className="space-y-3">
            <MarkdownText text={message.text ?? ""} className="text-slate-200" />
            {message.tags?.length ? (
              <div className="flex flex-wrap gap-2">
                {message.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-rice-100/10 px-2.5 py-1 text-xs text-rice-100">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            {aiMeta ? (
              <p className="rounded-xl border border-rice-100/10 bg-rice-100/6 p-3 text-xs leading-6 text-slate-400">
                服务状态：{aiMeta.fallbackUsed ? "已切换为本地教学示例回复" : `${aiMeta.model} 已返回`}
              </p>
            ) : null}
          </div>
        </AIOutputBox>
      )}
      <button
        type="button"
        onClick={onCopy}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rice-100/12 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-jade-300/34 hover:text-rice-100"
      >
        <Copy size={13} aria-hidden="true" />
        {copied ? "已复制" : "复制回答"}
      </button>
    </div>
  );
}

export default function AITutorPanel({
  mode = "embedded",
  context,
  defaultOpen,
  className = "",
}: AITutorPanelProps) {
  const [open, setOpen] = useState(defaultOpen ?? mode !== "floating");
  const [level, setLevel] = useState<TutorLevel>(context?.level ?? "middle");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<TutorMessage[]>(() => [getInitialMessage(context)]);
  const [loading, setLoading] = useState(false);
  const [activeLoadingAction, setActiveLoadingAction] = useState<LoadingAction>(null);
  const [loadingLabel, setLoadingLabel] = useState("正在请求AI助教服务...");
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [lastAiMeta, setLastAiMeta] = useState<AiRuntimeMeta | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeContext = useMemo<TutorContext>(
    () => ({
      ...context,
      level,
    }),
    [context, level],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const contextLabel = context?.source ? contextLabels[context.source] : "通用问答";
  const topic = context?.topic ?? "赵州桥结构";
  const isFloating = mode === "floating";
  const isPage = mode === "page";

  const askQuestion = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || loading) {
      return;
    }

    setQuestion("");
    setLoading(true);
    setActiveLoadingAction("ask");
    setLoadingLabel("正在请求AI助教服务...");
    setMessages((current) => [
      ...current,
      {
        id: createMessageId(),
        role: "student",
        text: trimmed,
      },
    ]);

    try {
      const response = await askTutor(trimmed, activeContext);
      setLastAiMeta(response.aiMeta ?? null);
      recordAiTutorQuestion(trimmed);
      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "assistant",
          response,
        },
      ]);
    } catch {
      addAssistantText("AI 服务暂时不可用，系统已切换为本地教学示例回复。请稍后再试，或继续围绕课程知识点提问。", ["本地兜底", "教学辅助"]);
    } finally {
      setLoading(false);
      setActiveLoadingAction(null);
    }
  };

  const addAssistantText = (text: string, tags: string[], aiMeta?: AiRuntimeMeta) => {
    setMessages((current) => [
      ...current,
      {
        id: createMessageId(),
        role: "assistant",
        text,
        tags,
        aiMeta,
      },
    ]);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void askQuestion(question);
  };

  const handleGenerateExplanation = async () => {
    if (loading) {
      return;
    }

    setLoading(true);
    setActiveLoadingAction("explanation");
    setLoadingLabel("正在生成分层讲解...");
    try {
      const response = await generateExplanation(topic, level);
      setLastAiMeta(response.aiMeta ?? null);
      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "assistant",
          response,
        },
      ]);
    } catch {
      addAssistantText("分层讲解暂时无法连接真实 AI，已保留本地教学示例回复。", ["本地兜底"]);
    } finally {
      setLoading(false);
      setActiveLoadingAction(null);
    }
  };

  const handleGenerateQuiz = async () => {
    if (loading) {
      return;
    }

    setLoading(true);
    setActiveLoadingAction("quiz");
    setLoadingLabel("正在生成课堂小题...");
    try {
      const quiz = await generateQuiz(topic);
      setLastAiMeta(quiz.aiMeta ?? null);
      addAssistantText(
        `自动出题｜${quiz.topic}\n${quiz.question}\n选项：${quiz.options.join("；")}\n参考答案：${quiz.answer}\n解析：${quiz.analysis}`,
        quiz.knowledgeTags,
        quiz.aiMeta,
      );
    } catch {
      addAssistantText("课堂小题生成暂时不可用，已切换为本地题目模板。", ["本地兜底"]);
    } finally {
      setLoading(false);
      setActiveLoadingAction(null);
    }
  };

  const handleGenerateSuggestion = async () => {
    if (loading) {
      return;
    }

    setLoading(true);
    setActiveLoadingAction("suggestion");
    setLoadingLabel("正在生成学习建议...");
    try {
      const suggestion = await generateLearningSuggestion(context?.progress ?? 0);
      setLastAiMeta(suggestion.aiMeta ?? null);
      addAssistantText(
        `学习建议\n${suggestion.summary}\n${suggestion.actions.map((action, index) => `${index + 1}. ${action}`).join("\n")}`,
        suggestion.knowledgeTags,
        suggestion.aiMeta,
      );
    } catch {
      addAssistantText("学习建议生成暂时不可用，已切换为本地学习路径建议。", ["本地兜底"]);
    } finally {
      setLoading(false);
      setActiveLoadingAction(null);
    }
  };

  const handleGenerateRepairAdvice = async () => {
    if (loading) {
      return;
    }

    setLoading(true);
    setActiveLoadingAction("repair");
    setLoadingLabel("正在生成修复探究建议...");
    try {
      const advice = await generateRepairAdvice(topic.includes("裂缝") ? "石材裂缝" : topic);
      setLastAiMeta(advice.aiMeta ?? null);
      addAssistantText(
        `修复建议｜${advice.damageType}\n${advice.advice}\n步骤：\n${advice.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}\n保护原则：${advice.protectionPrinciples.join("、")}\n注意：${advice.caution}`,
        advice.protectionPrinciples,
        advice.aiMeta,
      );
    } catch {
      addAssistantText("修复建议生成暂时不可用，已切换为本地保护原则示例。", ["本地兜底"]);
    } finally {
      setLoading(false);
      setActiveLoadingAction(null);
    }
  };

  const handleCopy = async (message: TutorMessage) => {
    try {
      await navigator.clipboard.writeText(getMessageText(message));
      setCopiedMessageId(message.id);
      window.setTimeout(() => setCopiedMessageId(null), 1400);
    } catch {
      setCopiedMessageId(null);
    }
  };

  const controlPanel = (
    <aside className="grid gap-4">
      <AIProviderSettings lastMeta={lastAiMeta} />

      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/95 p-4 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">分层讲解</p>
        <div className="mt-4 grid gap-2">
          {tutorLevelOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setLevel(option.value)}
              className={[
                "rounded-xl border p-3 text-left transition",
                level === option.value
                  ? "border-jade-500/34 bg-jade-500/12 text-ink-950 shadow-[0_14px_34px_rgba(47,111,115,0.12)]"
                  : "border-bronze-500/16 bg-rice-100/72 text-slate-700 hover:border-jade-500/26",
              ].join(" ")}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{option.description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/95 p-4 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">快捷问题</p>
        <div className="mt-4 grid gap-2">
          {tutorQuickQuestions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => void askQuestion(item)}
              className="rounded-xl border border-bronze-500/16 bg-rice-100/72 px-3 py-2 text-left text-sm leading-6 text-slate-700 transition hover:border-jade-500/32 hover:text-ink-950"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );

  const chatWindow = (
    <div
      className={[
        "digital-stage rounded-[1.75rem] p-3",
        isFloating ? "shadow-[0_24px_80px_rgba(15,23,42,0.28)]" : "",
      ].join(" ")}
    >
      <div
        className={[
          "relative z-10 grid overflow-hidden rounded-[1.35rem] border border-rice-100/12 bg-ink-950/78 text-rice-100",
          isFloating
            ? "max-h-[82vh] min-h-[620px] grid-rows-[auto_auto_auto_1fr_auto]"
            : "min-h-[640px] grid-rows-[auto_auto_1fr_auto]",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-3 border-b border-rice-100/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-bronze-300/12 text-bronze-300">
              <Bot size={21} aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold">AI 古桥助教</p>
              <p className="text-xs text-slate-300">
                {contextLabel} · {tutorLevelOptions.find((item) => item.value === level)?.label}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMessages([getInitialMessage(context)])}
              className="grid h-9 w-9 place-items-center rounded-xl border border-rice-100/12 text-slate-300 transition hover:border-bronze-300/34 hover:text-rice-100"
              aria-label="清空对话"
              title="清空对话"
            >
              <Eraser size={16} aria-hidden="true" />
            </button>
            {isFloating ? (
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-rice-100/12 text-slate-300 transition hover:border-bronze-300/34 hover:text-rice-100"
                aria-label="关闭AI助教"
                title="关闭AI助教"
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        {isFloating ? (
          <div className="border-b border-rice-100/10 px-5 py-3">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {tutorLevelOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setLevel(option.value)}
                  className={[
                    "shrink-0 rounded-full border px-3 py-1.5 text-xs transition",
                    level === option.value
                      ? "border-jade-300/42 bg-jade-300/14 text-jade-300"
                      : "border-rice-100/12 bg-rice-100/8 text-slate-300 hover:border-bronze-300/36 hover:text-rice-100",
                  ].join(" ")}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {tutorQuickQuestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void askQuestion(item)}
                  className="shrink-0 rounded-full border border-rice-100/12 bg-rice-100/8 px-3 py-1.5 text-xs text-slate-300 transition hover:border-jade-300/34 hover:text-rice-100"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="border-b border-rice-100/10 px-5 py-3">
          <div className="flex flex-wrap gap-2">
            <AIGeneratingButton
              icon={BrainCircuit}
              label="讲解当前主题"
              loading={activeLoadingAction === "explanation"}
              loadingLabel={loadingLabel}
              disabled={loading}
              onClick={() => void handleGenerateExplanation()}
              className="px-3 py-2 text-xs"
            />
            <AIGeneratingButton
              icon={Wand2}
              label="自动出题"
              loading={activeLoadingAction === "quiz"}
              loadingLabel={loadingLabel}
              disabled={loading}
              onClick={() => void handleGenerateQuiz()}
              className="px-3 py-2 text-xs"
            />
            <AIGeneratingButton
              icon={Sparkles}
              label="学习建议"
              loading={activeLoadingAction === "suggestion"}
              loadingLabel={loadingLabel}
              disabled={loading}
              onClick={() => void handleGenerateSuggestion()}
              className="px-3 py-2 text-xs"
            />
            {context?.source === "repair" ? (
              <AIGeneratingButton
                icon={MessageSquareText}
                label="修复建议"
                loading={activeLoadingAction === "repair"}
                loadingLabel={loadingLabel}
                disabled={loading}
                onClick={() => void handleGenerateRepairAdvice()}
                className="px-3 py-2 text-xs"
              />
            ) : null}
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((message) =>
            message.role === "student" ? (
              <div key={message.id} className="ml-auto max-w-[86%] whitespace-pre-line rounded-2xl bg-bronze-300 px-4 py-3 text-sm leading-7 text-ink-950">
                {message.text}
              </div>
            ) : (
              <AssistantMessage
                key={message.id}
                message={message}
                copied={copiedMessageId === message.id}
                onCopy={() => void handleCopy(message)}
              />
            ),
          )}
          {loading ? (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-rice-100/12 bg-rice-100/8 px-4 py-3 text-sm text-slate-300">
              <span className="ai-loading-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              {loadingLabel}
            </div>
          ) : null}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t border-rice-100/10 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="请输入你想了解的古桥结构问题"
              className="min-h-12 flex-1 rounded-xl border border-rice-100/12 bg-rice-100/10 px-4 text-sm text-rice-100 outline-none placeholder:text-slate-400 focus:border-jade-300/42"
            />
            <button type="submit" className="btn-primary px-5 py-3 text-sm" disabled={loading}>
              <Send size={16} aria-hidden="true" />
              发送
            </button>
          </div>
          <p className="mt-3 text-xs leading-6 text-slate-400">
            AI回答用于学习辅助。真实 API 仅由服务端代理调用，未配置或调用失败时自动切换为本地教学示例回复。
          </p>
        </form>
      </div>
    </div>
  );

  if (isFloating && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full border border-bronze-300/36 bg-ink-950 px-5 py-3 text-sm font-semibold text-rice-100 shadow-[0_18px_52px_rgba(15,23,42,0.32)] transition hover:-translate-y-0.5 hover:border-jade-300/50"
      >
        <Bot size={18} aria-hidden="true" />
        AI助教
      </button>
    );
  }

  if (isFloating) {
    return (
      <div className="fixed bottom-5 right-5 z-50 w-[min(94vw,460px)]">
        {chatWindow}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className={isPage ? "grid gap-6 lg:grid-cols-[330px_minmax(0,1fr)]" : "grid gap-5"}>
        {controlPanel}
        {chatWindow}
      </div>
    </div>
  );
}
