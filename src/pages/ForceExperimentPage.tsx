import { AlertTriangle, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import AITutorPanel from "../components/ai/AITutorPanel";
import BridgeLineShader from "../components/effects/BridgeLineShader";
import ForceBridgeScene from "../components/experiment/ForceBridgeScene";
import ForceComparisonPanel from "../components/experiment/ForceComparisonPanel";
import ForceControlPanel from "../components/experiment/ForceControlPanel";
import ForceExplanationPanel from "../components/experiment/ForceExplanationPanel";
import ForceQuestionPanel from "../components/experiment/ForceQuestionPanel";
import type {
  ForceBridgeType,
  ForceLoadPosition,
  ForceLoadSize,
} from "../data/forceExperiment";
import {
  recordForceBridgeTypeChanged,
  recordForceLabVisited,
  recordForceLoadChanged,
  recordForceQuestionsAnswered,
  recordForceSimulationStarted,
} from "../store/learningStore";

export default function ForceExperimentPage() {
  const [loadSize, setLoadSize] = useState<ForceLoadSize>("medium");
  const [loadPosition, setLoadPosition] = useState<ForceLoadPosition>("center");
  const [bridgeType, setBridgeType] = useState<ForceBridgeType>("openSpandrel");
  const [running, setRunning] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [simulationKey, setSimulationKey] = useState(0);

  useEffect(() => {
    recordForceLabVisited();
  }, []);

  const startSimulation = () => {
    setRunning(true);
    setSimulationKey((current) => current + 1);
    recordForceSimulationStarted();
  };

  const handleLoadSizeChange = (value: ForceLoadSize) => {
    setLoadSize(value);
    recordForceLoadChanged();
  };

  const handleLoadPositionChange = (value: ForceLoadPosition) => {
    setLoadPosition(value);
    recordForceLoadChanged();
  };

  const handleBridgeTypeChange = (value: ForceBridgeType) => {
    setBridgeType(value);
    recordForceBridgeTypeChanged();
  };

  const resetSimulation = () => {
    setRunning(false);
    setLoadSize("medium");
    setLoadPosition("center");
    setBridgeType("openSpandrel");
    setSimulationKey((current) => current + 1);
  };

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel relative overflow-hidden rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <BridgeLineShader className="absolute right-0 top-0 h-full w-[56%] opacity-45" />
          <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-bronze-300">
                <Activity size={17} aria-hidden="true" />
                力往哪里走
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">
                拱桥受力路径可视化实验
              </h1>
              <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
                通过调节荷载大小、荷载位置和桥型，观察压力如何从桥面进入结构，并沿拱圈传向两侧桥基。
              </p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <p className="flex gap-2 text-sm leading-7 text-slate-300">
                <AlertTriangle className="mt-1 shrink-0 text-bronze-300" size={17} aria-hidden="true" />
                本实验为教学简化模拟，用于帮助理解拱桥受力传递方向，不替代真实工程仿真或结构计算。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)_340px]">
          <ForceControlPanel
            loadSize={loadSize}
            loadPosition={loadPosition}
            bridgeType={bridgeType}
            comparisonMode={comparisonMode}
            onLoadSizeChange={handleLoadSizeChange}
            onLoadPositionChange={handleLoadPositionChange}
            onBridgeTypeChange={handleBridgeTypeChange}
            onStart={startSimulation}
            onReset={resetSimulation}
            onToggleComparison={() => setComparisonMode((current) => !current)}
          />

          <ForceBridgeScene
            loadSize={loadSize}
            loadPosition={loadPosition}
            bridgeType={bridgeType}
            running={running}
            simulationKey={simulationKey}
          />

          <ForceExplanationPanel
            loadSize={loadSize}
            loadPosition={loadPosition}
            bridgeType={bridgeType}
            comparisonMode={comparisonMode}
          />
        </div>

        <div className="mt-6 grid gap-6">
          {comparisonMode ? <ForceComparisonPanel /> : null}
          <ForceQuestionPanel onComplete={recordForceQuestionsAnswered} />
        </div>

        <AITutorPanel
          mode="floating"
          context={{
            source: "force",
            topic: `拱桥受力路径：${bridgeType}`,
          }}
        />
      </div>
    </section>
  );
}
