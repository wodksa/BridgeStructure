import { BadgeInfo, Bot, GitCompareArrows } from "lucide-react";
import { useState } from "react";
import {
  getBridgeTypeOption,
  getLoadPositionOption,
  getLoadSizeOption,
  type ForceBridgeType,
  type ForceLoadPosition,
  type ForceLoadSize,
} from "../../data/forceExperiment";
import { generateExplanation } from "../../services/aiTutorService";
import type { TutorAnswer } from "../../types";
import AIGeneratingButton from "../ai/AIGeneratingButton";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type ForceExplanationPanelProps = {
  loadSize: ForceLoadSize;
  loadPosition: ForceLoadPosition;
  bridgeType: ForceBridgeType;
  comparisonMode: boolean;
};

export default function ForceExplanationPanel({
  loadSize,
  loadPosition,
  bridgeType,
  comparisonMode,
}: ForceExplanationPanelProps) {
  const load = getLoadSizeOption(loadSize);
  const position = getLoadPositionOption(loadPosition);
  const bridge = getBridgeTypeOption(bridgeType);
  const [aiExplanation, setAiExplanation] = useState<TutorAnswer | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleGenerateAiExplanation = async () => {
    if (aiLoading) {
      return;
    }

    setAiLoading(true);
    try {
      const response = await generateExplanation(
        `拱桥受力实验：${bridge.label}，${load.valueLabel}，荷载位于${position.label}`,
        "middle",
      );
      setAiExplanation(response);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <aside className="grid gap-5">
      <div className="ink-panel rounded-2xl p-6 text-rice-100">
        <p className="text-sm font-semibold tracking-[0.16em] text-bronze-300">动态解释</p>
        <h2 className="mt-3 text-2xl font-semibold">{bridge.label}</h2>
        <div className="mt-5 grid gap-4">
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="text-sm font-semibold text-jade-300">当前荷载</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {load.valueLabel}，约 {load.forceValue}kN。{load.description}
            </p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="text-sm font-semibold text-jade-300">受力路径说明</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {position.description}{bridge.pathExplanation}
            </p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
            <p className="text-sm font-semibold text-jade-300">为什么更稳定</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{bridge.stabilityExplanation}</p>
          </div>
          <AIGeneratingButton
            icon={Bot}
            label="生成AI实验解释"
            loading={aiLoading}
            loadingLabel="正在生成AI解释"
            onClick={() => void handleGenerateAiExplanation()}
            className="px-4 py-3 text-sm"
          />
          {aiExplanation ? (
            <AIOutputBox
              tone="dark"
              title={<p className="text-sm font-semibold text-jade-300">AI实验解释</p>}
            >
              <MarkdownText text={aiExplanation.answer} className="text-slate-300" />
              {aiExplanation.aiMeta?.fallbackUsed ? (
                <p className="mt-3 text-xs leading-6 text-slate-400">真实 API 暂不可用，已切换为本地教学示例回复。</p>
              ) : null}
            </AIOutputBox>
          ) : null}
        </div>
      </div>

      <div className="rounded-2xl border border-bronze-500/20 bg-bronze-500/10 p-5">
        <div className="flex items-center gap-2 text-ink-950">
          <BadgeInfo size={18} aria-hidden="true" />
          <h3 className="font-semibold">教学简化模拟</h3>
        </div>
        <p className="mt-3 text-sm leading-7 text-slate-700">
          本实验用前端简化逻辑表现受力方向，用于辅助理解“力往哪里走”，不替代真实工程仿真或结构计算。
        </p>
      </div>

      {comparisonMode ? (
        <div className="rounded-2xl border border-jade-500/22 bg-jade-500/10 p-5">
          <div className="flex items-center gap-2 text-ink-950">
            <GitCompareArrows size={18} aria-hidden="true" />
            <h3 className="font-semibold">梁桥与拱桥对比</h3>
          </div>
          <div className="mt-4 grid gap-3 text-sm leading-7 text-slate-700">
            <p>梁桥：主要观察梁体弯曲，跨中区域容易成为教学关注点。</p>
            <p>拱桥：把压力沿拱圈转化并传递到两侧桥基。</p>
            <p>敞肩拱：在主拱基础上通过小拱进一步减轻自重，并为洪水通过提供空间。</p>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
