import { Bot, CheckCircle2, Sparkles, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import type { BridgePartDetail } from "../../data/bridgeParts";
import { generateExplanation } from "../../services/aiTutorService";
import type { TutorAnswer } from "../../types";
import AIGeneratingButton from "../ai/AIGeneratingButton";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type StructureInfoPanelProps = {
  part: BridgePartDetail;
};

export default function StructureInfoPanel({ part }: StructureInfoPanelProps) {
  const [showAiExplanation, setShowAiExplanation] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<TutorAnswer | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    setShowAiExplanation(false);
    setAiExplanation(null);
    setAiLoading(false);
  }, [part.id]);

  const handleAiExplanation = async () => {
    setShowAiExplanation(true);

    if (aiExplanation || aiLoading) {
      return;
    }

    setAiLoading(true);
    try {
      const response = await generateExplanation(`赵州桥结构部件：${part.name}`, "middle");
      setAiExplanation(response);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <aside className="grid gap-5">
      <div className="ink-panel rounded-2xl p-6 text-rice-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-bronze-300">当前选中部件</p>
            <h2 className="mt-3 text-3xl font-semibold">{part.name}</h2>
          </div>
          <span className="h-4 w-4 rounded-full ring-4 ring-rice-100/12" style={{ backgroundColor: part.color }} />
        </div>
        <p className="mt-3 text-sm text-slate-300">
          拆解方向：{part.explodeDirection}，偏移量 [{part.explodeOffset.join(", ")}]
        </p>

        <div className="mt-5 grid gap-4">
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="text-sm font-semibold text-jade-300">结构作用</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{part.structureRole}</p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="text-sm font-semibold text-jade-300">常见病害</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{part.commonDamage}</p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-jade-300">
              <Wrench size={15} aria-hidden="true" />
              修复建议
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{part.repairSuggestion}</p>
          </div>
        </div>

        <AIGeneratingButton
          icon={Bot}
          label="AI 教学提示"
          loading={aiLoading}
          loadingLabel="正在生成AI教学提示"
          onClick={() => void handleAiExplanation()}
          variant="primary"
          className="mt-5 w-full px-4 py-3 text-sm"
        />
      </div>

      {showAiExplanation ? (
        <div className="rounded-2xl border border-jade-500/22 bg-jade-500/10 p-5 lg:self-start">
          <AIOutputBox
            title={
              <div className="flex items-center gap-2 text-ink-950">
                <Sparkles size={18} aria-hidden="true" />
                <h3 className="font-semibold">AI 助教教学提示</h3>
              </div>
            }
          >
            <MarkdownText text={aiLoading ? "正在根据当前部件生成教学化讲解..." : aiExplanation?.answer ?? part.teachingPrompt} />
          </AIOutputBox>
          {aiExplanation?.aiMeta?.fallbackUsed ? (
            <p className="mt-3 rounded-xl border border-bronze-500/18 bg-bronze-500/10 p-3 text-xs leading-6 text-slate-700">
              真实 API 暂不可用，已切换为本地教学示例回复。
            </p>
          ) : null}
          <p className="mt-3 flex gap-2 text-sm leading-7 text-slate-700">
            <CheckCircle2 className="mt-1 shrink-0 text-jade-500" size={16} aria-hidden="true" />
            AI 回答用于学习辅助，关键结论以课程内容和教师审核为准。
          </p>
        </div>
      ) : null}
    </aside>
  );
}
