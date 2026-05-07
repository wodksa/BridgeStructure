import { BrainCircuit, CheckCircle2, Clock3, Sparkles, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AIGeneratingButton from "../components/ai/AIGeneratingButton";
import AIOutputBox from "../components/ai/AIOutputBox";
import MarkdownText from "../components/ai/MarkdownText";
import QuizQuestionCard from "../components/quiz/QuizQuestionCard";
import QuizResultPanel from "../components/quiz/QuizResultPanel";
import { quizQuestions } from "../data/quiz";
import { generateLearningSuggestion, generateQuiz } from "../services/aiTutorService";
import {
  recordQuizCompleted,
  recordQuizPageVisited,
  recordQuizResultViewed,
  recordQuizStarted,
  useLearningState,
} from "../store/learningStore";
import type {
  GeneratedQuiz,
  KnowledgeMastery,
  LearningSuggestion,
  QuizAnswerValue,
  QuizAttemptRecord,
  QuizQuestion,
  QuizWrongQuestion,
} from "../types";

type QuizMode = "local" | "ai";

const topicOptions = ["赵州桥结构", "敞肩拱原理", "拱桥受力路径", "古桥保护原则", "综合复习"];
const countOptions = [3, 5];
const difficultyOptions = ["基础", "进阶"];

function normalizeAnswer(answer: QuizAnswerValue | null) {
  if (Array.isArray(answer)) {
    return [...answer].sort();
  }

  return answer;
}

function isAnswerCorrect(question: QuizQuestion, answer: QuizAnswerValue | null) {
  if (answer === null) {
    return false;
  }

  const normalizedUserAnswer = normalizeAnswer(answer);
  const normalizedCorrectAnswer = normalizeAnswer(question.answer);

  return JSON.stringify(normalizedUserAnswer) === JSON.stringify(normalizedCorrectAnswer);
}

function buildMastery(questions: QuizQuestion[], answers: Record<string, QuizAnswerValue | null>): KnowledgeMastery[] {
  const groups = new Map<string, { total: number; correct: number }>();

  questions.forEach((question) => {
    const current = groups.get(question.knowledgePoint) ?? { total: 0, correct: 0 };
    current.total += 1;
    if (isAnswerCorrect(question, answers[question.id] ?? null)) {
      current.correct += 1;
    }
    groups.set(question.knowledgePoint, current);
  });

  return Array.from(groups.entries()).map(([knowledgePoint, value]) => ({
    knowledgePoint,
    total: value.total,
    correct: value.correct,
    percent: Math.round((value.correct / value.total) * 100),
  }));
}

function buildWrongQuestions(questions: QuizQuestion[], answers: Record<string, QuizAnswerValue | null>) {
  return questions.reduce<QuizWrongQuestion[]>((items, question) => {
    const userAnswer = answers[question.id] ?? null;

    if (isAnswerCorrect(question, userAnswer)) {
      return items;
    }

    items.push({
      id: question.id,
      stem: question.stem,
      userAnswer,
      correctAnswer: question.answer,
      knowledgePoint: question.knowledgePoint,
      reviewLessonTitle: question.reviewLessonTitle,
      reviewRoute: question.reviewRoute,
    });

    return items;
  }, []);
}

function answerFromGeneratedQuiz(quiz: GeneratedQuiz): QuizAnswerValue {
  if (quiz.type === "judge") {
    return quiz.answer === "正确" || quiz.answer.toLowerCase() === "true";
  }

  if (quiz.type === "multiple") {
    return quiz.answer
      .split(/[、,，;；]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return quiz.answer;
}

function generatedQuizToQuestion(quiz: GeneratedQuiz, index: number): QuizQuestion | null {
  if (!quiz.question || !quiz.options.length || !quiz.answer) {
    return null;
  }

  const type = quiz.type === "multiple" || quiz.type === "judge" ? quiz.type : "single";
  const knowledgePoint = quiz.knowledgeTags[0] ?? quiz.topic;

  return {
    id: `ai-${Date.now()}-${index}`,
    type,
    stem: quiz.question,
    options: type === "judge" ? undefined : quiz.options,
    answer: answerFromGeneratedQuiz({ ...quiz, type }),
    analysis: quiz.analysis,
    knowledgePoint,
    difficulty: "进阶",
    reviewLessonTitle: "课程总览",
    reviewRoute: "/course",
    score: 10,
  };
}

function fallbackLocalQuestions(count: number, topic: string) {
  const matched = quizQuestions.filter((question) => topic === "综合复习" || question.knowledgePoint.includes(topic) || topic.includes(question.knowledgePoint));
  const source = matched.length >= count ? matched : quizQuestions;
  return source.slice(0, count);
}

export default function QuizPage() {
  const { state } = useLearningState();
  const [mode, setMode] = useState<QuizMode | null>(null);
  const [topic, setTopic] = useState(topicOptions[0]);
  const [questionCount, setQuestionCount] = useState(3);
  const [difficulty, setDifficulty] = useState(difficultyOptions[0]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswerValue | null>>({});
  const [submittedQuestionIds, setSubmittedQuestionIds] = useState<string[]>([]);
  const [resultRecord, setResultRecord] = useState<QuizAttemptRecord | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<LearningSuggestion | null>(null);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generationNote, setGenerationNote] = useState("");
  const [startedAt, setStartedAt] = useState(() => Date.now());

  useEffect(() => {
    recordQuizPageVisited();
  }, []);

  useEffect(() => {
    if (resultRecord) {
      recordQuizResultViewed();
    }
  }, [resultRecord]);

  const currentQuestion = questions[currentIndex];
  const submitted = currentQuestion ? submittedQuestionIds.includes(currentQuestion.id) : false;
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] ?? null : null;
  const correct = currentQuestion ? isAnswerCorrect(currentQuestion, selectedAnswer) : false;
  const previousRecordText = useMemo(() => {
    if (state.quiz.score === null || state.quiz.total === null) {
      return "";
    }

    return `上次得分：${state.quiz.score}/${state.quiz.total}，可重新练习观察进步。`;
  }, [state.quiz.score, state.quiz.total]);

  const beginQuiz = (nextMode: QuizMode, nextQuestions: QuizQuestion[], nextTopic: string) => {
    setMode(nextMode);
    setQuestions(nextQuestions);
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedQuestionIds([]);
    setResultRecord(null);
    setAiSuggestion(null);
    setSuggestionLoading(false);
    setStartedAt(Date.now());
    recordQuizStarted(nextMode, nextTopic);
  };

  const startLocalQuiz = () => {
    setGenerationNote("");
    beginQuiz("local", quizQuestions, "本地题库练习");
  };

  const startAiQuiz = async () => {
    setGenerating(true);
    setGenerationNote("正在生成 AI 练习题...");

    try {
      const generated = await Promise.all(
        Array.from({ length: questionCount }, (_, index) => generateQuiz(`${topic}｜${difficulty}｜第${index + 1}题`)),
      );
      const generatedQuestions = generated
        .map((item, index) => generatedQuizToQuestion(item, index))
        .filter((item): item is QuizQuestion => Boolean(item));

      if (generatedQuestions.length === questionCount) {
        setGenerationNote("AI 练习已生成，可直接答题。");
        beginQuiz("ai", generatedQuestions, topic);
        return;
      }

      setGenerationNote("AI 返回格式不完整，已回退到本地题库。");
      beginQuiz("local", fallbackLocalQuestions(questionCount, topic), `${topic}（本地回退）`);
    } catch {
      setGenerationNote("AI 暂不可用，已回退到本地题库。");
      beginQuiz("local", fallbackLocalQuestions(questionCount, topic), `${topic}（本地回退）`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectAnswer = (answer: QuizAnswerValue) => {
    if (!currentQuestion) {
      return;
    }

    setAnswers((current) => ({
      ...current,
      [currentQuestion.id]: answer,
    }));
  };

  const handleSubmit = () => {
    if (!currentQuestion || submittedQuestionIds.includes(currentQuestion.id)) {
      return;
    }

    setSubmittedQuestionIds((current) => [...current, currentQuestion.id]);
  };

  const finishQuiz = async () => {
    const totalScore = questions.reduce((sum, question) => sum + question.score, 0);
    const score = questions.reduce(
      (sum, question) => sum + (isAnswerCorrect(question, answers[question.id] ?? null) ? question.score : 0),
      0,
    );
    const correctCount = questions.filter((question) => isAnswerCorrect(question, answers[question.id] ?? null)).length;
    const mastery = buildMastery(questions, answers);
    const wrongQuestions = buildWrongQuestions(questions, answers);

    const record: QuizAttemptRecord = {
      completedAt: new Date().toISOString(),
      mode: mode ?? "local",
      topic: mode === "ai" ? topic : "本地题库练习",
      score,
      totalScore,
      correctCount,
      correctRate: Math.round((correctCount / questions.length) * 100),
      wrongQuestions,
      learningTimeSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      mastery,
    };

    setResultRecord(record);
    recordQuizCompleted(record);
    setSuggestionLoading(true);
    setAiSuggestion(null);

    try {
      const weakKnowledgePoints = wrongQuestions.map((item) => item.knowledgePoint);
      const suggestion = await generateLearningSuggestion({
        lastScore: score,
        weakKnowledgePoints,
      });
      setAiSuggestion(suggestion);
    } finally {
      setSuggestionLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex >= questions.length - 1) {
      void finishQuiz();
      return;
    }

    setCurrentIndex((current) => current + 1);
  };

  const handleRestart = () => {
    setMode(null);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedQuestionIds([]);
    setResultRecord(null);
    setAiSuggestion(null);
    setSuggestionLoading(false);
    setStartedAt(Date.now());
  };

  if (resultRecord) {
    return (
      <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <div className="relative z-10 mx-auto max-w-7xl">
          <QuizResultPanel
            record={resultRecord}
            aiSuggestion={aiSuggestion}
            suggestionLoading={suggestionLoading}
            onRestart={handleRestart}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_370px] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-bronze-300">
                <BrainCircuit size={17} aria-hidden="true" />
                我学会了什么
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">练习测评与即时反馈</h1>
              <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
                支持稳定的本地题库练习，也支持通过后端 AI 代理生成练习题。答题完成后，系统只保存本次真实测评结果和错题知识点。
              </p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <p className="flex gap-2 text-sm leading-7 text-slate-300">
                <Sparkles className="mt-1 shrink-0 text-jade-300" size={17} aria-hidden="true" />
                本测评是课程闭环中的诊断节点：答题、反馈、复习路径、AI建议和我的学习记录会相互连接。
              </p>
              {previousRecordText ? (
                <p className="mt-4 flex gap-2 rounded-2xl border border-rice-100/12 bg-rice-100/8 p-3 text-sm leading-7 text-slate-300">
                  <Clock3 className="mt-1 shrink-0 text-bronze-300" size={16} aria-hidden="true" />
                  {previousRecordText}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {!mode || !currentQuestion ? (
          <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_420px]">
            <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
              <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">练习模式</p>
              <h2 className="mt-2 text-2xl font-semibold text-ink-950">选择本次真实练习来源</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <button
                  type="button"
                  onClick={startLocalQuiz}
                  className="rounded-2xl border border-jade-500/24 bg-jade-500/10 p-5 text-left transition hover:-translate-y-0.5 hover:border-jade-500/38"
                >
                  <CheckCircle2 className="text-jade-500" size={24} aria-hidden="true" />
                  <span className="mt-4 block text-lg font-semibold text-ink-950">本地题库练习</span>
                  <span className="mt-2 block text-sm leading-7 text-slate-600">使用课程内置题库，离线稳定可用。</span>
                </button>
                <div className="rounded-2xl border border-bronze-500/24 bg-bronze-500/10 p-5 transition hover:-translate-y-0.5 hover:border-bronze-500/38">
                  <Wand2 className="text-bronze-500" size={24} aria-hidden="true" />
                  <span className="mt-4 block text-lg font-semibold text-ink-950">AI生成练习</span>
                  <span className="mt-2 block text-sm leading-7 text-slate-600">通过后端代理生成题目，异常时自动回退本地题库。</span>
                  <AIGeneratingButton
                    icon={Wand2}
                    label="开始生成"
                    loading={generating}
                    loadingLabel="正在生成AI练习"
                    onClick={() => void startAiQuiz()}
                    variant="light"
                    className="mt-4 w-full px-4 py-3 text-sm"
                  />
                </div>
              </div>
              {generationNote ? (
                <AIOutputBox className="mt-5" maxHeightClassName="max-h-[160px]">
                  <MarkdownText text={generationNote} />
                </AIOutputBox>
              ) : null}
            </div>

            <aside className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
              <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">AI生成设置</p>
              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-semibold text-ink-950">
                  题目范围
                  <select value={topic} onChange={(event) => setTopic(event.target.value)} className="rounded-xl border border-bronze-500/18 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-jade-500/36">
                    {topicOptions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-950">
                  题目数量
                  <select value={questionCount} onChange={(event) => setQuestionCount(Number(event.target.value))} className="rounded-xl border border-bronze-500/18 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-jade-500/36">
                    {countOptions.map((item) => (
                      <option key={item} value={item}>{item}题</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-950">
                  难度
                  <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="rounded-xl border border-bronze-500/18 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-jade-500/36">
                    {difficultyOptions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
            </aside>
          </div>
        ) : (
          <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
            <QuizQuestionCard
              question={currentQuestion}
              currentIndex={currentIndex}
              totalCount={questions.length}
              selectedAnswer={selectedAnswer}
              submitted={submitted}
              correct={correct}
              isLastQuestion={currentIndex === questions.length - 1}
              onSelectAnswer={handleSelectAnswer}
              onSubmit={handleSubmit}
              onNext={handleNext}
            />

            <aside className="grid gap-5 lg:self-start">
              <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
                <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">答题进度</p>
                <p className="mt-3 text-4xl font-semibold text-ink-950">
                  {submittedQuestionIds.length}/{questions.length}
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-600">提交每题后会显示解析，完成后写入本机学习记录。</p>
              </div>

              <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
                <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">本题知识点</p>
                <h2 className="mt-3 text-xl font-semibold text-ink-950">{currentQuestion.knowledgePoint}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  难度：{currentQuestion.difficulty}。如果答错，系统会推荐回到“{currentQuestion.reviewLessonTitle}”复习。
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
