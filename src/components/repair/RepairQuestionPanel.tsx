import { HelpCircle } from "lucide-react";
import { useState } from "react";
import { repairInquiryQuestions } from "../../data/repairLab";

export default function RepairQuestionPanel() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-500">
            <HelpCircle size={16} aria-hidden="true" />
            探究问题
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink-950">把AI建议转化为自己的判断</h2>
        </div>
        <span className="rounded-full border border-jade-500/18 bg-jade-500/10 px-3 py-1.5 text-sm font-semibold text-jade-600">
          已回答 {answeredCount}/{repairInquiryQuestions.length}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {repairInquiryQuestions.map((item) => {
          const selected = answers[item.id];
          const correct = selected === item.answer;
          return (
            <article key={item.id} className="rounded-2xl border border-bronze-500/16 bg-rice-100/70 p-4">
              <h3 className="text-base font-semibold text-ink-950">{item.question}</h3>
              <div className="mt-4 grid gap-2">
                {item.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAnswers((current) => ({ ...current, [item.id]: option }))}
                    className={[
                      "rounded-xl border px-3 py-2 text-left text-sm leading-6 transition",
                      selected === option
                        ? correct
                          ? "border-jade-500/32 bg-jade-500/12 text-jade-700"
                          : "border-red-500/28 bg-red-500/10 text-red-600"
                        : "border-bronze-500/14 bg-rice-50/72 text-slate-700 hover:border-jade-500/28",
                    ].join(" ")}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {selected ? (
                <p className="mt-3 rounded-xl border border-slate-500/10 bg-rice-50/82 p-3 text-sm leading-7 text-slate-700">
                  {correct ? item.feedback : `再想一想。提示：${item.feedback}`}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
