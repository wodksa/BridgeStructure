import type { ReactNode } from "react";

type AIOutputBoxTone = "dark" | "light";

type AIOutputBoxProps = {
  title?: ReactNode;
  children: ReactNode;
  tone?: AIOutputBoxTone;
  maxHeightClassName?: string;
  className?: string;
  bodyClassName?: string;
};

const toneClasses: Record<AIOutputBoxTone, string> = {
  dark: "border-rice-100/12 bg-rice-100/8 text-slate-200",
  light: "border-jade-500/18 bg-white/72 text-slate-700",
};

export default function AIOutputBox({
  title,
  children,
  tone = "light",
  maxHeightClassName = "max-h-[260px]",
  className = "",
  bodyClassName = "",
}: AIOutputBoxProps) {
  return (
    <section
      className={[
        "ai-output-box rounded-2xl border p-4",
        toneClasses[tone],
        className,
      ].join(" ")}
    >
      {title ? <div className="mb-3 shrink-0">{title}</div> : null}
      <div
        className={[
          "ai-output-scroll min-h-0 overflow-y-auto pr-2 text-sm leading-7",
          maxHeightClassName,
          bodyClassName,
        ].join(" ")}
      >
        {children}
      </div>
    </section>
  );
}
