import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

type ForceQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
};

const questions: ForceQuestion[] = [
  {
    id: "center-load",
    question: "当荷载在桥中央时，力主要传向哪里？",
    options: ["只停留在桥面中间", "沿拱圈传向两侧桥基", "只传向栏板"],
    answer: "沿拱圈传向两侧桥基",
    explanation: "中央荷载会通过桥面进入拱圈，再较均衡地传向左右桥基。",
  },
  {
    id: "small-arch",
    question: "敞肩拱的小拱有什么作用？",
    options: ["只作为装饰", "减轻自重并帮助泄洪", "让桥基失去作用"],
    answer: "减轻自重并帮助泄洪",
    explanation: "小拱是敞肩拱的关键，能减少实心部分重量，也能增加水流通过空间。",
  },
  {
    id: "foundation",
    question: "为什么桥基对拱桥很重要？",
    options: ["桥基承接拱脚压力", "桥基只负责美观", "桥基可以完全省略"],
    answer: "桥基承接拱脚压力",
    explanation: "拱桥把压力传向两端，桥基是否稳定直接影响整体安全。",
  },
];

type ForceQuestionPanelProps = {
  onComplete?: () => void;
};

export default function ForceQuestionPanel({ onComplete }: ForceQuestionPanelProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    if (answeredCount >= questions.length) {
      onComplete?.();
    }
  }, [answeredCount, onComplete]);

  return (
    <section className="rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
      <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-500">
        <HelpCircle size={16} aria-hidden="true" />
        即时反馈
      </p>
      <h2 className="mt-2 text-2xl font-semibold text-ink-950">互动学习任务</h2>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {questions.map((item, index) => {
          const selected = answers[item.id];
          const correct = selected === item.answer;
          return (
            <div key={item.id} className="rounded-2xl border border-bronze-500/16 bg-rice-100/70 p-4">
              <p className="text-sm font-semibold text-jade-500">问题{index + 1}</p>
              <h3 className="mt-2 font-semibold leading-7 text-ink-950">{item.question}</h3>
              <div className="mt-4 grid gap-2">
                {item.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                  onClick={() => setAnswers((current) => ({ ...current, [item.id]: option }))}
                    className={[
                      "rounded-xl border px-3 py-2 text-left text-sm transition",
                      selected === option
                        ? correct
                          ? "border-jade-500/36 bg-jade-500/12 text-jade-500"
                          : "border-orange-500/36 bg-orange-500/12 text-orange-700"
                        : "border-bronze-500/14 bg-rice-50/72 text-slate-700 hover:border-jade-500/28",
                    ].join(" ")}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {selected ? (
                <div className="mt-4 flex gap-2 rounded-xl border border-slate-500/10 bg-white/70 p-3 text-sm leading-7 text-slate-700">
                  {correct ? (
                    <CheckCircle2 className="mt-1 shrink-0 text-jade-500" size={17} aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-1 shrink-0 text-orange-600" size={17} aria-hidden="true" />
                  )}
                  <span>{correct ? "回答正确。" : "再想一想。"}{item.explanation}</span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
