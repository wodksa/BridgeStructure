import { Eye, EyeOff, PlayCircle, Rotate3D, Undo2 } from "lucide-react";

type ExplodeControlProps = {
  exploded: boolean;
  labelsVisible: boolean;
  autoDemoRunning: boolean;
  onExplode: () => void;
  onRestore: () => void;
  onToggleAutoDemo: () => void;
  onToggleLabels: () => void;
};

export default function ExplodeControl({
  exploded,
  labelsVisible,
  autoDemoRunning,
  onExplode,
  onRestore,
  onToggleAutoDemo,
  onToggleLabels,
}: ExplodeControlProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button
        type="button"
        onClick={onExplode}
        disabled={exploded}
        className="btn-primary px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-55"
      >
        <Rotate3D size={17} aria-hidden="true" />
        结构拆解
      </button>

      <button
        type="button"
        onClick={onRestore}
        disabled={!exploded}
        className="btn-secondary px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Undo2 size={17} aria-hidden="true" />
        复原模型
      </button>

      <button
        type="button"
        onClick={onToggleAutoDemo}
        className={[
          "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition",
          autoDemoRunning
            ? "border-jade-300/45 bg-jade-300/20 text-jade-100 shadow-glow"
            : "border-rice-100/14 bg-rice-100/8 text-rice-100 hover:bg-rice-100/14",
        ].join(" ")}
      >
        <PlayCircle size={17} aria-hidden="true" />
        {autoDemoRunning ? "讲解中" : "自动讲解"}
      </button>

      <button
        type="button"
        onClick={onToggleLabels}
        className="btn-secondary px-4 py-3 text-sm"
      >
        {labelsVisible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        {labelsVisible ? "隐藏标签" : "显示标签"}
      </button>
    </div>
  );
}
