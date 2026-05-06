type ProgressRingProps = {
  value: number;
  label: string;
};

export default function ProgressRing({ value, label }: ProgressRingProps) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);

  return (
    <div className="flex items-center gap-4">
      <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label={`${label}${value}%`}>
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="rgba(13, 27, 24, 0.1)"
          strokeWidth="10"
        />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="#2f8f83"
          strokeLinecap="round"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 56 56)"
        />
        <text
          x="56"
          y="61"
          textAnchor="middle"
          className="fill-ink-950 text-xl font-semibold"
        >
          {value}%
        </text>
      </svg>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-lg font-semibold text-ink-950">已进入结构学习阶段</p>
      </div>
    </div>
  );
}
