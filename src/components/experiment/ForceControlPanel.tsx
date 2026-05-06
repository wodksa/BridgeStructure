import { GitCompareArrows, PlayCircle, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  bridgeTypeOptions,
  loadPositionOptions,
  loadSizeOptions,
  type ForceBridgeType,
  type ForceLoadPosition,
  type ForceLoadSize,
} from "../../data/forceExperiment";

type ForceControlPanelProps = {
  loadSize: ForceLoadSize;
  loadPosition: ForceLoadPosition;
  bridgeType: ForceBridgeType;
  comparisonMode: boolean;
  onLoadSizeChange: (value: ForceLoadSize) => void;
  onLoadPositionChange: (value: ForceLoadPosition) => void;
  onBridgeTypeChange: (value: ForceBridgeType) => void;
  onStart: () => void;
  onReset: () => void;
  onToggleComparison: () => void;
};

const loadSizeIndex: Record<ForceLoadSize, number> = {
  light: 0,
  medium: 1,
  heavy: 2,
};

const loadPositionIndex: Record<ForceLoadPosition, number> = {
  left: 0,
  center: 1,
  right: 2,
};

export default function ForceControlPanel({
  loadSize,
  loadPosition,
  bridgeType,
  comparisonMode,
  onLoadSizeChange,
  onLoadPositionChange,
  onBridgeTypeChange,
  onStart,
  onReset,
  onToggleComparison,
}: ForceControlPanelProps) {
  return (
    <aside className="glass-panel rounded-2xl p-5 lg:self-start">
      <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
        <SlidersHorizontal size={16} aria-hidden="true" />
        实验控制台
      </p>

      <div className="mt-6 grid gap-6">
        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-ink-950">荷载大小</p>
            <span className="rounded-full bg-jade-500/12 px-3 py-1 text-sm font-semibold text-jade-500">
              {loadSizeOptions[loadSizeIndex[loadSize]].valueLabel}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={1}
            value={loadSizeIndex[loadSize]}
            onChange={(event) => onLoadSizeChange(loadSizeOptions[Number(event.target.value)].id)}
            className="mt-3 w-full accent-jade-500"
            aria-label="荷载大小滑块"
          />
          <div className="mt-2 grid grid-cols-3 text-xs text-slate-500">
            {loadSizeOptions.map((item) => (
              <span key={item.id} className="text-center first:text-left last:text-right">
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-ink-950">荷载位置</p>
            <span className="rounded-full bg-bronze-500/12 px-3 py-1 text-sm font-semibold text-bronze-500">
              {loadPositionOptions[loadPositionIndex[loadPosition]].label}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={1}
            value={loadPositionIndex[loadPosition]}
            onChange={(event) => onLoadPositionChange(loadPositionOptions[Number(event.target.value)].id)}
            className="mt-3 w-full accent-bronze-500"
            aria-label="荷载位置滑块"
          />
          <div className="mt-2 grid grid-cols-3 text-xs text-slate-500">
            {loadPositionOptions.map((item) => (
              <span key={item.id} className="text-center first:text-left last:text-right">
                {item.label.replace("桥", "")}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-ink-950">桥型选择</p>
          <div className="mt-3 grid gap-2">
            {bridgeTypeOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onBridgeTypeChange(item.id)}
                className={[
                  "rounded-xl border px-3 py-3 text-left text-sm transition",
                  bridgeType === item.id
                    ? "border-jade-500/34 bg-jade-500/12 text-ink-950"
                    : "border-bronze-500/16 bg-rice-50/72 text-slate-700 hover:border-jade-500/26 hover:text-ink-950",
                ].join(" ")}
              >
                <span className="block font-semibold">{item.label}</span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <button type="button" onClick={onStart} className="btn-primary px-4 py-3 text-sm">
          <PlayCircle size={17} aria-hidden="true" />
          开始模拟
        </button>
        <button type="button" onClick={onReset} className="btn-ghost px-4 py-3 text-sm">
          <RotateCcw size={17} aria-hidden="true" />
          重置实验
        </button>
        <button
          type="button"
          onClick={onToggleComparison}
          className={[
            "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition",
            comparisonMode
              ? "border-jade-500/35 bg-jade-500/12 text-jade-500"
              : "border-bronze-500/24 bg-rice-50/72 text-ink-800 hover:border-jade-500/30",
          ].join(" ")}
        >
          <GitCompareArrows size={17} aria-hidden="true" />
          {comparisonMode ? "关闭对比" : "对比普通梁桥"}
        </button>
      </div>
    </aside>
  );
}
