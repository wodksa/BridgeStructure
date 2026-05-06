type ProgressBarProps = {
  value: number;
  label?: string;
  tone?: "jade" | "bronze" | "ink";
};

const toneClass = {
  jade: "bg-jade-500",
  bronze: "bg-bronze-500",
  ink: "bg-ink-950",
};

export default function ProgressBar({ value, label, tone = "jade" }: ProgressBarProps) {
  const safeValue = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div>
      {label ? (
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-ink-950">{label}</span>
          <span className="text-slate-500">{safeValue}%</span>
        </div>
      ) : null}
      <div className="h-2 overflow-hidden rounded-full bg-slate-200/70">
        <div className={`h-full rounded-full transition-all ${toneClass[tone]}`} style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}
