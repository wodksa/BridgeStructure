import type { ReactNode } from "react";

type GlassGlowCardProps = {
  children: ReactNode;
  className?: string;
};

export default function GlassGlowCard({ children, className = "" }: GlassGlowCardProps) {
  return <div className={`glass-glow-card ${className}`}>{children}</div>;
}
