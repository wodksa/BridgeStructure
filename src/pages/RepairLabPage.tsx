import { ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AITutorPanel from "../components/ai/AITutorPanel";
import RepairComparisonPanel from "../components/repair/RepairComparisonPanel";
import RepairDamageScene from "../components/repair/RepairDamageScene";
import RepairQuestionPanel from "../components/repair/RepairQuestionPanel";
import RepairResultCard from "../components/repair/RepairResultCard";
import RepairWorkflowPanel from "../components/repair/RepairWorkflowPanel";
import { getRepairDamageById, type RepairDamageId } from "../data/repairLab";
import { generateRepairAdvice } from "../services/aiTutorService";
import {
  completeRepairLab,
  recordRepairAdviceGenerated,
  recordRepairDamageSelected,
  recordRepairLabVisited,
} from "../store/learningStore";
import type { RepairAdvice } from "../types";

export default function RepairLabPage() {
  const [selectedDamageId, setSelectedDamageId] = useState<RepairDamageId>("stone-crack");
  const [diagnosedDamageId, setDiagnosedDamageId] = useState<RepairDamageId | "">("");
  const [selectedPrincipleIds, setSelectedPrincipleIds] = useState(["minimal", "safety", "monitoring"]);
  const [repairAdvice, setRepairAdvice] = useState<RepairAdvice | null>(null);
  const [adviceLoading, setAdviceLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const selectedDamage = useMemo(() => getRepairDamageById(selectedDamageId), [selectedDamageId]);

  useEffect(() => {
    recordRepairLabVisited();
  }, []);

  const handleSelectDamage = (id: RepairDamageId) => {
    setSelectedDamageId(id);
    recordRepairDamageSelected(getRepairDamageById(id).name);
    setDiagnosedDamageId("");
    setSelectedPrincipleIds(["minimal", "safety", "monitoring"]);
    setRepairAdvice(null);
    setCompleted(false);
  };

  const togglePrinciple = (id: string) => {
    setSelectedPrincipleIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const handleGenerateAdvice = async () => {
    setAdviceLoading(true);
    setRepairAdvice(null);
    setCompleted(false);

    try {
      const advice = await generateRepairAdvice(selectedDamage.name, {
        selectedPrincipleIds,
        selectedDamage: selectedDamage.name,
      });
      setRepairAdvice(advice);
      recordRepairAdviceGenerated();
    } finally {
      setAdviceLoading(false);
    }
  };

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_390px] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-bronze-300">
                <Wrench size={17} aria-hidden="true" />
                桥如何修
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">AI虚拟修复探究任务</h1>
              <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
                以古桥病害为课堂问题，引导学生完成“观察位置、判断类型、查看AI分析、选择保护原则、生成建议卡”的探究流程。
              </p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <p className="flex gap-2 text-sm leading-7 text-slate-300">
                <ShieldCheck className="mt-1 shrink-0 text-jade-300" size={17} aria-hidden="true" />
                本页是教学探究任务，不是文物修复业务系统。AI建议用于课堂讨论，真实工程必须由专业机构勘察、设计和审批。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <RepairDamageScene
            selectedDamageId={selectedDamageId}
            completed={completed}
            onSelectDamage={handleSelectDamage}
          />

          <RepairWorkflowPanel
            selectedDamage={selectedDamage}
            diagnosedDamageId={diagnosedDamageId}
            selectedPrincipleIds={selectedPrincipleIds}
            repairAdvice={repairAdvice}
            adviceLoading={adviceLoading}
            completed={completed}
            onDiagnose={setDiagnosedDamageId}
            onTogglePrinciple={togglePrinciple}
            onGenerateAdvice={() => void handleGenerateAdvice()}
            onComplete={() => {
              setCompleted(true);
              completeRepairLab();
            }}
          />
          {repairAdvice?.aiMeta?.fallbackUsed ? (
            <div className="rounded-2xl border border-bronze-500/18 bg-bronze-500/10 p-4 text-sm leading-7 text-slate-700">
              真实 API 暂不可用，已切换为本地教学示例回复。当前建议仍可用于课堂讨论，但关键结论需以教师审核和专业文保判断为准。
            </div>
          ) : null}
        </div>

        <div className="mt-7 grid gap-6">
          <RepairComparisonPanel damage={selectedDamage} repairAdvice={repairAdvice} />
          <RepairQuestionPanel />
          <RepairResultCard
            damage={selectedDamage}
            repairAdvice={repairAdvice}
            selectedPrincipleIds={selectedPrincipleIds}
            completed={completed}
          />
        </div>

        <div className="mt-7 rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-500">
            <Sparkles size={16} aria-hidden="true" />
            课堂定位
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            学生在这里练习的是保护决策思维：先看见病害，再说清原因和风险，最后用“最小干预、可逆性、保留历史信息、结构安全、定期监测”组织建议。平台通过AI生成讨论材料，但不把AI包装成真实修复审批工具。
          </p>
        </div>

        <AITutorPanel
          mode="floating"
          context={{
            source: "repair",
            topic: selectedDamage.name,
          }}
        />
      </div>
    </section>
  );
}
