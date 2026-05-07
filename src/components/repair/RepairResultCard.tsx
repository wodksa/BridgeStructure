import { Award, BookOpen, CheckCircle2 } from "lucide-react";
import type { RepairAdvice } from "../../types";
import type { RepairDamage } from "../../data/repairLab";
import { repairPrinciples } from "../../data/repairLab";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type RepairResultCardProps = {
  damage: RepairDamage;
  repairAdvice: RepairAdvice | null;
  selectedPrincipleIds: string[];
  completed: boolean;
};

export default function RepairResultCard({
  damage,
  repairAdvice,
  selectedPrincipleIds,
  completed,
}: RepairResultCardProps) {
  const selectedPrinciples = repairPrinciples.filter((principle) => selectedPrincipleIds.includes(principle.id));

  if (!repairAdvice) {
    return (
      <div className="rounded-[1.75rem] border border-jade-500/18 bg-jade-500/10 p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-950">
          <Award size={17} aria-hidden="true" />
          古桥保护建议卡
        </p>
        <p className="mt-3 text-sm leading-7 text-slate-700">
          完成病害判断、原则选择并生成AI建议后，这里会形成可截图展示的学习结果卡。
        </p>
      </div>
    );
  }

  return (
    <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-300">
            <Award size={17} aria-hidden="true" />
            古桥保护建议卡
          </p>
          <h2 className="mt-2 text-2xl font-semibold">{damage.name}探究结果</h2>
        </div>
        <span className="rounded-full border border-jade-300/30 bg-jade-300/12 px-3 py-1.5 text-sm font-semibold text-jade-200">
          {completed ? "任务已完成" : "建议已生成"}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
          <p className="text-sm font-semibold text-bronze-300">选择的病害</p>
          <p className="mt-2 text-lg font-semibold">{damage.name}</p>
          <p className="mt-2 text-sm leading-7 text-slate-300">{damage.description}</p>
        </div>
        <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
          <p className="text-sm font-semibold text-bronze-300">AI分析</p>
          <AIOutputBox tone="dark" maxHeightClassName="max-h-[220px]" className="mt-3">
            <MarkdownText text={damage.aiAnalysis} className="text-slate-300" />
          </AIOutputBox>
        </div>
        <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
          <p className="text-sm font-semibold text-bronze-300">修复原则</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {repairAdvice.protectionPrinciples.map((principle) => (
              <span key={principle} className="rounded-full bg-jade-300/12 px-2.5 py-1 text-xs text-jade-200">
                {principle}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-300">学生选择：{selectedPrinciples.map((item) => item.name).join("、")}</p>
        </div>
        <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
          <p className="text-sm font-semibold text-bronze-300">学习评价</p>
          <p className="mt-2 flex gap-2 text-sm leading-7 text-slate-300">
            <CheckCircle2 className="mt-1 shrink-0 text-jade-300" size={16} aria-hidden="true" />
            能够从病害现象出发，结合最小干预、可逆性、保留历史信息、结构安全和定期监测形成保护建议。
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-bronze-300/16 bg-bronze-300/10 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-bronze-200">
          <BookOpen size={16} aria-hidden="true" />
          推荐继续学习
        </p>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          返回受力可视化实验，重点观察桥基与拱脚的传力关系；再完成练习测评中的古桥保护题，检查自己是否理解“保护不是翻新”。
        </p>
      </div>
    </div>
  );
}
