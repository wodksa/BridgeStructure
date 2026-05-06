import { ArrowRight, CheckCircle2, RotateCcw, Send, XCircle } from "lucide-react";
import type { QuizAnswerValue, QuizQuestion } from "../../types";

type QuizQuestionCardProps = {
  question: QuizQuestion;
  currentIndex: number;
  totalCount: number;
  selectedAnswer: QuizAnswerValue | null;
  submitted: boolean;
  correct: boolean;
  isLastQuestion: boolean;
  onSelectAnswer: (answer: QuizAnswerValue) => void;
  onSubmit: () => void;
  onNext: () => void;
};

function formatAnswer(answer: QuizAnswerValue | null) {
  if (answer === null) {
    return "未作答";
  }

  if (Array.isArray(answer)) {
    return answer.join("、");
  }

  if (typeof answer === "boolean") {
    return answer ? "正确" : "错误";
  }

  return answer;
}

function answerSelected(selectedAnswer: QuizAnswerValue | null, option: string | boolean) {
  if (Array.isArray(selectedAnswer)) {
    return typeof option === "string" && selectedAnswer.includes(option);
  }

  return selectedAnswer === option;
}

export default function QuizQuestionCard({
  question,
  currentIndex,
  totalCount,
  selectedAnswer,
  submitted,
  correct,
  isLastQuestion,
  onSelectAnswer,
  onSubmit,
  onNext,
}: QuizQuestionCardProps) {
  const progressPercent = Math.round(((currentIndex + 1) / totalCount) * 100);
  const options = question.type === "judge" ? ["正确", "错误"] : question.options ?? [];
  const canSubmit = selectedAnswer !== null && (!Array.isArray(selectedAnswer) || selectedAnswer.length > 0);

  const handleOptionClick = (option: string) => {
    if (submitted) {
      return;
    }

    if (question.type === "judge") {
      onSelectAnswer(option === "正确");
      return;
    }

    if (question.type === "multiple") {
      const current = Array.isArray(selectedAnswer) ? selectedAnswer : [];
      onSelectAnswer(current.includes(option) ? current.filter((item) => item !== option) : [...current, option]);
      return;
    }

    onSelectAnswer(option);
  };

  return (
    <div className="digital-stage rounded-[1.75rem] p-4">
      <div className="relative z-10 overflow-hidden rounded-[1.35rem] border border-rice-100/12 bg-ink-950/78 p-6 text-rice-100">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-bronze-300">即时反馈测评</p>
            <h2 className="mt-2 text-2xl font-semibold">第 {currentIndex + 1} 题 / 共 {totalCount} 题</h2>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 px-4 py-3 text-sm text-slate-300">
            {question.difficulty} · {question.score}分 · {question.knowledgePoint}
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-rice-100/12">
          <div className="h-full rounded-full bg-jade-300 transition-all" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="mt-8 rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-jade-300">
            {question.type === "single" ? "单选题" : question.type === "multiple" ? "多选题" : "判断题"}
          </p>
          <h1 className="mt-3 text-2xl font-semibold leading-10 text-rice-100">{question.stem}</h1>
        </div>

        <div className="mt-6 grid gap-3">
          {options.map((option) => {
            const optionValue = question.type === "judge" ? option === "正确" : option;
            const active = answerSelected(selectedAnswer, optionValue);
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleOptionClick(option)}
                className={[
                  "rounded-2xl border px-4 py-3 text-left text-sm leading-7 transition",
                  active
                    ? "border-bronze-300/50 bg-bronze-300/14 text-rice-100 shadow-bronze"
                    : "border-rice-100/12 bg-rice-100/8 text-slate-300 hover:border-jade-300/32 hover:text-rice-100",
                  submitted ? "cursor-default" : "",
                ].join(" ")}
              >
                {option}
              </button>
            );
          })}
        </div>

        {submitted ? (
          <div
            className={[
              "mt-6 rounded-2xl border p-5",
              correct ? "border-jade-300/28 bg-jade-300/10" : "border-red-300/30 bg-red-400/10",
            ].join(" ")}
          >
            <p className="flex items-center gap-2 text-base font-semibold">
              {correct ? (
                <>
                  <CheckCircle2 className="text-jade-300" size={18} aria-hidden="true" />
                  回答正确，结构判断很稳。
                </>
              ) : (
                <>
                  <XCircle className="text-red-200" size={18} aria-hidden="true" />
                  这题还需要回看相关知识点。
                </>
              )}
            </p>
            <div className="mt-4 grid gap-3 text-sm leading-7 text-slate-300 md:grid-cols-2">
              <p className="rounded-xl border border-rice-100/10 bg-rice-100/8 p-3">
                你的答案：{formatAnswer(selectedAnswer)}
              </p>
              <p className="rounded-xl border border-rice-100/10 bg-rice-100/8 p-3">
                正确答案：{formatAnswer(question.answer)}
              </p>
            </div>
            <p className="mt-4 rounded-xl border border-rice-100/10 bg-rice-100/8 p-3 text-sm leading-7 text-slate-300">
              解析：{question.analysis}
            </p>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="text-sm leading-7 text-slate-400">
            推荐复习：{question.reviewLessonTitle}
          </div>
          <div className="flex gap-3">
            {!submitted ? (
              <button type="button" onClick={onSubmit} disabled={!canSubmit} className="btn-primary px-4 py-3 text-sm disabled:opacity-50">
                <Send size={16} aria-hidden="true" />
                提交当前题
              </button>
            ) : (
              <button type="button" onClick={onNext} className="btn-primary px-4 py-3 text-sm">
                {isLastQuestion ? (
                  <>
                    <RotateCcw size={16} aria-hidden="true" />
                    查看结果
                  </>
                ) : (
                  <>
                    下一题
                    <ArrowRight size={16} aria-hidden="true" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
