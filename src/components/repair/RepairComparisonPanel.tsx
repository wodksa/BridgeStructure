import { ArrowRight, CheckCircle2, ScanLine } from "lucide-react";
import type { RepairAdvice } from "../../types";
import type { RepairDamage } from "../../data/repairLab";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type RepairComparisonPanelProps = {
  damage: RepairDamage;
  repairAdvice: RepairAdvice | null;
};

export default function RepairComparisonPanel({ damage, repairAdvice }: RepairComparisonPanelProps) {
  return (
    <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
            <ScanLine size={16} aria-hidden="true" />
            修复前 / 保护后
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink-950">用状态变化理解保护目标</h2>
        </div>
        <p className="max-w-xl text-sm leading-7 text-slate-600">示意对比强调“风险被识别、历史信息被保留、结构安全被关注”，不是把古桥变成全新的外观。</p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <div className="rounded-2xl border border-red-500/16 bg-red-500/8 p-5">
          <p className="text-sm font-semibold text-red-600">修复前</p>
          <div className="relative mt-5 h-48 overflow-hidden rounded-2xl border border-red-500/16 bg-ink-950/88">
            <div className="absolute left-1/2 top-16 h-28 w-[78%] -translate-x-1/2 rounded-t-full border-[16px] border-bronze-300/48 border-b-0" />
            <div className="absolute left-1/2 top-11 h-4 w-[86%] -translate-x-1/2 rounded-full bg-rice-100/18" />
            <div className="absolute left-[18%] top-[62%] h-20 w-16 rounded-t-xl border border-rice-100/14 bg-rice-100/8" />
            <div className="absolute right-[18%] top-[62%] h-20 w-16 rounded-t-xl border border-rice-100/14 bg-rice-100/8" />
            <div className="absolute left-[42%] top-[42%] h-16 w-1 -rotate-12 rounded-full bg-red-300 shadow-[0_0_18px_rgba(252,165,165,0.55)]" />
            <div className="absolute bottom-6 left-1/2 h-10 w-[86%] -translate-x-1/2 rounded-full bg-jade-300/10" />
            <span className="absolute right-4 top-4 rounded-full border border-red-300/34 bg-red-400/18 px-3 py-1 text-xs text-red-100">
              {damage.name}
            </span>
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-700">{damage.description}</p>
        </div>

        <div className="hidden items-center justify-center text-bronze-500 lg:flex">
          <ArrowRight size={28} aria-hidden="true" />
        </div>

        <div className="rounded-2xl border border-jade-500/18 bg-jade-500/8 p-5">
          <p className="text-sm font-semibold text-jade-600">保护后</p>
          <div className="relative mt-5 h-48 overflow-hidden rounded-2xl border border-jade-500/16 bg-ink-950/88">
            <div className="absolute left-1/2 top-16 h-28 w-[78%] -translate-x-1/2 rounded-t-full border-[16px] border-bronze-300/58 border-b-0" />
            <div className="absolute left-1/2 top-11 h-4 w-[86%] -translate-x-1/2 rounded-full bg-rice-100/24" />
            <div className="absolute left-[18%] top-[62%] h-20 w-16 rounded-t-xl border border-jade-300/18 bg-jade-300/9" />
            <div className="absolute right-[18%] top-[62%] h-20 w-16 rounded-t-xl border border-jade-300/18 bg-jade-300/9" />
            <div className="absolute left-[40%] top-[38%] h-20 w-20 rounded-full border border-jade-300/38 bg-jade-300/10" />
            <CheckCircle2 className="absolute left-[47%] top-[48%] text-jade-200" size={24} aria-hidden="true" />
            <div className="absolute bottom-6 left-1/2 h-10 w-[86%] -translate-x-1/2 rounded-full bg-jade-300/14" />
            <span className="absolute right-4 top-4 rounded-full border border-jade-300/34 bg-jade-400/18 px-3 py-1 text-xs text-jade-100">
              监测中
            </span>
          </div>
          {repairAdvice ? (
            <AIOutputBox className="mt-4" maxHeightClassName="max-h-[180px]">
              <MarkdownText text={`${damage.afterState} 注意：${repairAdvice.caution}`} />
            </AIOutputBox>
          ) : (
            <p className="mt-4 text-sm leading-7 text-slate-700">生成保护建议后，这里会呈现保护后的课堂状态。</p>
          )}
        </div>
      </div>
    </div>
  );
}
