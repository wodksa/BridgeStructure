import type { ReactNode } from "react";

type GlassPanelProps = {
  children: ReactNode;
  className?: string;
  tone?: "light" | "dark";
};

export default function GlassPanel({ children, className = "", tone = "light" }: GlassPanelProps) {
  const toneClass = tone === "dark" ? "ink-card text-rice-100" : "glass-panel text-ink-800";

  return <div className={`${toneClass} rounded-2xl ${className}`}>{children}</div>;
}
