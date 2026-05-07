import { Bot, CheckCircle2, ClipboardList, Sparkles, Wrench } from "lucide-react";
import type { RepairAdvice } from "../../types";
import type { RepairDamage, RepairDamageId } from "../../data/repairLab";
import { repairDamages, repairPrinciples, repairWorkflowSteps } from "../../data/repairLab";
import AIGeneratingButton from "../ai/AIGeneratingButton";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type RepairWorkflowPanelProps = {
  selectedDamage: RepairDamage;
  diagnosedDamageId: RepairDamageId | "";
  selectedPrincipleIds: string[];
  repairAdvice: RepairAdvice | null;
  adviceLoading: boolean;
  completed: boolean;
  onDiagnose: (id: RepairDamageId) => void;
  onTogglePrinciple: (id: string) => void;
  onGenerateAdvice: () => void;
  onComplete: () => void;
};

const riskClass: Record<RepairDamage["riskLevel"], string> = {
  低: "bg-jade-500/12 text-jade-600",
  中: "bg-bronze-500/12 text-bronze-600",
  高: "bg-red-500/12 text-red-600",
};

export default function RepairWorkflowPanel({
  selectedDamage,
  diagnosedDamageId,
  selectedPrincipleIds,
  repairAdvice,
  adviceLoading,
  completed,
  onDiagnose,
  onTogglePrinciple,
  onGenerateAdvice,
  onComplete,
}: RepairWorkflowPanelProps) {
  const diagnosisCorrect = diagnosedDamageId === selectedDamage.id;
  const selectedPrinciples = repairPrinciples.filter((principle) => selectedPrincipleIds.includes(principle.id));
  const canGenerate = diagnosisCorrect && selectedPrincipleIds.length > 0 && !adviceLoading;

  const activeStep = completed
    ? 6
    : repairAdvice
      ? 5
      : diagnosisCorrect && selectedPrincipleIds.length > 0
        ? 4
        : diagnosisCorrect
          ? 3
          : diagnosedDamageId
            ? 2
            : 1;

  return (
    <aside className="grid gap-5 lg:self-start">
      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
          <ClipboardList size={16} aria-hidden="true" />
          探究流程
        </p>
        <div className="mt-4 grid gap-2">
          {repairWorkflowSteps.map((step, index) => {
            const stepNumber = index + 1;
            const done = stepNumber < activeStep;
            const active = stepNumber === activeStep;
            return (
              <div
                key={step}
                className={[
                  "flex items-center gap-3 rounded-xl border px-3 py-2 text-sm",
                  done
                    ? "border-jade-500/20 bg-jade-500/10 text-jade-600"
                    : active
                      ? "border-bronze-500/28 bg-bronze-500/10 text-ink-950"
                      : "border-slate-500/10 bg-rice-100/64 text-slate-500",
                ].join(" ")}
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink-950 text-xs text-rice-100">
                  {done ? <CheckCircle2 size={14} aria-hidden="true" /> : stepNumber}
                </span>
                {step}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">病害说明</p>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-ink-950">{selectedDamage.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{selectedDamage.locationLabel}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${riskClass[selectedDamage.riskLevel]}`}>
            风险{selectedDamage.riskLevel}
          </span>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-700">{selectedDamage.description}</p>
        <div className="mt-4 rounded-2xl border border-bronze-500/14 bg-rice-100/70 p-3">
          <p className="text-sm font-semibold text-ink-950">可能原因</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {selectedDamage.possibleCauses.map((cause) => (
              <span key={cause} className="rounded-full bg-bronze-500/10 px-2.5 py-1 text-xs text-bronze-700">
                {cause}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">判断病害类型</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {repairDamages.map((damage) => (
            <button
              key={damage.id}
              type="button"
              onClick={() => onDiagnose(damage.id)}
              className={[
                "rounded-xl border px-3 py-2 text-sm font-semibold transition",
                diagnosedDamageId === damage.id
                  ? diagnosisCorrect
                    ? "border-jade-500/32 bg-jade-500/12 text-jade-600"
                    : "border-red-500/30 bg-red-500/10 text-red-600"
                  : "border-bronze-500/16 bg-rice-100/72 text-slate-700 hover:border-jade-500/28",
              ].join(" ")}
            >
              {damage.name}
            </button>
          ))}
        </div>
        {diagnosedDamageId ? (
          <p className="mt-3 rounded-xl border border-slate-500/10 bg-rice-100/72 p-3 text-sm leading-7 text-slate-700">
            {diagnosisCorrect ? "判断正确，可以查看AI分析并选择保护原则。" : "这个判断还不准确，请重新观察病害位置和表现。"}
          </p>
        ) : null}
      </div>

      {diagnosisCorrect ? (
        <div className="ink-panel rounded-2xl p-5 text-rice-100">
          <p className="flex items-center gap-2 text-sm font-semibold text-bronze-300">
            <Sparkles size={16} aria-hidden="true" />
            AI分析
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-300">{selectedDamage.aiAnalysis}</p>
          <p className="mt-3 rounded-xl border border-rice-100/12 bg-rice-100/8 p-3 text-xs leading-6 text-slate-400">
            推荐保护思路：{selectedDamage.recommendedProtection}
          </p>
        </div>
      ) : null}

      <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/94 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
        <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-500">
          <Wrench size={16} aria-hidden="true" />
          修复原则选择
        </p>
        <div className="mt-4 grid gap-2">
          {repairPrinciples.map((principle) => (
            <button
              key={principle.id}
              type="button"
              disabled={!diagnosisCorrect}
              onClick={() => onTogglePrinciple(principle.id)}
              className={[
                "rounded-xl border px-3 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-50",
                selectedPrincipleIds.includes(principle.id)
                  ? "border-jade-500/32 bg-jade-500/12 text-jade-600"
                  : "border-bronze-500/16 bg-rice-100/72 text-slate-700 hover:border-jade-500/28",
              ].join(" ")}
            >
              <span className="block text-sm font-semibold">{principle.name}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">{principle.description}</span>
            </button>
          ))}
        </div>
        <AIGeneratingButton
          icon={Bot}
          label="生成保护建议"
          loading={adviceLoading}
          loadingLabel="正在生成建议"
          onClick={onGenerateAdvice}
          disabled={!canGenerate}
          variant="primary"
          className="mt-5 w-full px-4 py-3 text-sm"
        />
        {repairAdvice ? (
          <div className="mt-4 rounded-2xl border border-jade-500/18 bg-jade-500/10 p-4 text-sm leading-7 text-slate-700">
            <AIOutputBox title={<p className="font-semibold text-ink-950">已生成AI建议</p>}>
              <MarkdownText text={repairAdvice.advice} />
            </AIOutputBox>
            <p className="mt-2 text-xs text-slate-500">学生选择原则：{selectedPrinciples.map((item) => item.name).join("、")}</p>
            <button type="button" onClick={onComplete} className="btn-secondary mt-4 w-full px-3 py-2 text-xs">
              完成探究任务
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
