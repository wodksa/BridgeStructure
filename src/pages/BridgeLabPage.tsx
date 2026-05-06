import { ArrowRight, BadgeInfo, BrainCircuit, Cuboid, MousePointer2, ScanLine, Tags } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AITutorPanel from "../components/ai/AITutorPanel";
import BridgeModel from "../components/bridge3d/BridgeModel";
import ExplodeControl from "../components/bridge3d/ExplodeControl";
import LearningTaskPanel, { type StructureTask } from "../components/bridge3d/LearningTaskPanel";
import StructureInfoPanel from "../components/bridge3d/StructureInfoPanel";
import SubtleParticleField from "../components/effects/SubtleParticleField";
import { bridgePartDetails, getBridgePartDetail, type BridgePartId } from "../data/bridgeParts";
import {
  completeStructureLab,
  recordStructureExplode,
  recordStructureLabVisited,
  recordStructurePartClick,
} from "../store/learningStore";

const demoSequence = bridgePartDetails.map((part) => part.id);

const structureTasks: StructureTask[] = [
  {
    id: "recognize-boundary",
    title: "识别桥面前后挡板",
    description: "点击桥梁前面挡板和后面挡板，观察它们如何形成桥面两侧的边界与围护结构。",
  },
  {
    id: "trace-load",
    title: "理解桥面到桥墩的传力路径",
    description: "依次观察桥面与桥墩，说明通行荷载如何由桥面传给下部支撑结构。",
  },
  {
    id: "compare-railings",
    title: "比较左右栏杆的防护作用",
    description: "点击左右栏杆，思考栏杆为什么既是安全构件，也是古桥文化装饰的一部分。",
  },
];

const labSignals = [
  { label: "旋转观察", icon: MousePointer2 },
  { label: "点击讲解", icon: Tags },
  { label: "拆解复原", icon: Cuboid },
  { label: "AI提示", icon: BrainCircuit },
];

export default function BridgeLabPage() {
  const [selectedPartId, setSelectedPartId] = useState<BridgePartId>("part6");
  const [hoveredPartId, setHoveredPartId] = useState<BridgePartId | null>(null);
  const [exploded, setExploded] = useState(false);
  const [labelsVisible, setLabelsVisible] = useState(true);
  const [autoDemoRunning, setAutoDemoRunning] = useState(false);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);

  const selectedPart = useMemo(() => getBridgePartDetail(selectedPartId), [selectedPartId]);
  const hoveredPart = hoveredPartId ? getBridgePartDetail(hoveredPartId) : null;

  useEffect(() => {
    recordStructureLabVisited();
  }, []);

  const applyTaskForPart = (partId: BridgePartId) => {
    const autoCompletedTasks: string[] = [];

    if (partId === "part1" || partId === "part2") {
      autoCompletedTasks.push("recognize-boundary");
    }

    if (partId === "part3" || partId === "part6") {
      autoCompletedTasks.push("trace-load");
    }

    if (partId === "part4" || partId === "part5") {
      autoCompletedTasks.push("compare-railings");
    }

    if (autoCompletedTasks.length > 0) {
      setCompletedTaskIds((current) => Array.from(new Set([...current, ...autoCompletedTasks])));
    }
  };

  const handlePartSelect = (partId: BridgePartId) => {
    setSelectedPartId(partId);
    recordStructurePartClick(partId);
    applyTaskForPart(partId);
  };

  useEffect(() => {
    if (completedTaskIds.length >= structureTasks.length) {
      completeStructureLab();
    }
  }, [completedTaskIds.length]);

  useEffect(() => {
    if (!autoDemoRunning) {
      return undefined;
    }

    setExploded(true);
    setSelectedPartId(demoSequence[0]);

    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      if (index >= demoSequence.length) {
        window.clearInterval(timer);
        setAutoDemoRunning(false);
        return;
      }
      setSelectedPartId(demoSequence[index]);
    }, 1650);

    return () => window.clearInterval(timer);
  }, [autoDemoRunning]);

  const toggleTask = (id: string) => {
    setCompletedTaskIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-8 xl:grid-cols-[1fr_420px] xl:items-end">
            <div>
              <div className="flex flex-wrap gap-2">
                {labSignals.map((signal) => {
                  const Icon = signal.icon;
                  return (
                    <span
                      key={signal.label}
                      className="inline-flex items-center gap-2 rounded-full border border-rice-100/12 bg-rice-100/8 px-3 py-1.5 text-sm text-slate-200"
                    >
                      <Icon size={16} aria-hidden="true" />
                      {signal.label}
                    </span>
                  );
                })}
              </div>
              <p className="mt-7 text-sm font-semibold tracking-[0.22em] text-bronze-300">数字孪生实验台</p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">赵州桥 3D 结构拆解课堂</h1>
              <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
                以 part1 至 part6 六个模型节点为教学对象，支持旋转观察、平滑拆解、标签跟随、部件高亮与结构说明，让古桥结构从静态模型变为可讲授、可探究的课堂对象。
              </p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-bronze-300">
                <ScanLine size={16} aria-hidden="true" />
                实验台控制
              </p>
              <ExplodeControl
                exploded={exploded}
                labelsVisible={labelsVisible}
                autoDemoRunning={autoDemoRunning}
                onExplode={() => {
                  setAutoDemoRunning(false);
                  setExploded(true);
                  recordStructureExplode("exploded");
                }}
                onRestore={() => {
                  setAutoDemoRunning(false);
                  setExploded(false);
                  recordStructureExplode("restored");
                }}
                onToggleAutoDemo={() => setAutoDemoRunning((current) => !current)}
                onToggleLabels={() => setLabelsVisible((current) => !current)}
              />
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
          <div className="grid gap-4">
            <div className="digital-stage rounded-[1.75rem] p-3">
              <SubtleParticleField density={34} />
              <div className="relative z-10">
                <BridgeModel
                  selectedPartId={selectedPartId}
                  exploded={exploded}
                  labelsVisible={labelsVisible}
                  onPartSelect={handlePartSelect}
                  onPartHover={setHoveredPartId}
                />
              </div>
            </div>
            <div className="grid gap-3 rounded-2xl border border-bronze-500/18 bg-rice-50/90 p-4 shadow-[0_16px_42px_rgba(15,23,42,0.08)] md:grid-cols-[auto_1fr] md:items-center">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-jade-500/12 text-jade-500">
                <BadgeInfo size={19} aria-hidden="true" />
              </span>
              <p className="text-sm leading-7 text-slate-700">
                当前{hoveredPart ? `悬停：${hoveredPart.name}` : "可拖拽模型观察"}
                ，已选中：<span className="font-semibold text-ink-950">{selectedPart.name}</span>。模型可通过鼠标拖动旋转、滚轮缩放，点击部件后在右侧查看结构作用、常见病害与修复建议。
              </p>
            </div>
          </div>

          <StructureInfoPanel part={selectedPart} />
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_340px]">
          <LearningTaskPanel tasks={structureTasks} completedTaskIds={completedTaskIds} onToggleTask={toggleTask} />

          <div className="ink-panel rounded-2xl p-6 text-rice-100">
            <p className="text-sm font-semibold tracking-[0.18em] text-bronze-300">结构图例</p>
            <h2 className="mt-2 text-xl font-semibold">part1 至 part6 部件控制</h2>
            <div className="mt-5 grid gap-2">
              {bridgePartDetails.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => handlePartSelect(part.id)}
                  className={[
                    "flex items-center justify-between rounded-xl border px-3 py-3 text-left text-sm transition",
                    selectedPartId === part.id
                      ? "border-bronze-300/50 bg-bronze-300/14 text-rice-100 shadow-bronze"
                      : "border-rice-100/12 bg-rice-100/8 text-slate-300 hover:border-jade-300/34 hover:bg-rice-100/12 hover:text-rice-100",
                  ].join(" ")}
                >
                  <span>
                    <span className="font-semibold text-bronze-300">{part.id}</span> · {part.name}
                  </span>
                  <span className="h-3 w-3 rounded-full ring-2 ring-rice-100/18" style={{ backgroundColor: part.color }} />
                </button>
              ))}
            </div>
            <Link to="/experiment/force" className="btn-primary mt-5 w-full px-4 py-3 text-sm">
              下一步：进入受力实验
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <AITutorPanel
          mode="floating"
          context={{
            source: "structure",
            topic: selectedPart ? `赵州桥3D结构拆解：${selectedPart.name}` : "赵州桥3D结构拆解",
          }}
        />
      </div>
    </section>
  );
}
