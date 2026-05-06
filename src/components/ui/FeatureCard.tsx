import type { LucideIcon } from "lucide-react";

type FeatureCardProps = {
  title: string;
  description: string;
  detail: string;
  icon: LucideIcon;
};

export default function FeatureCard({ title, description, detail, icon: Icon }: FeatureCardProps) {
  return (
    <article className="glass-glow-card group relative h-full overflow-hidden rounded-2xl border border-bronze-500/22 bg-rice-50/90 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.09)] transition duration-300 hover:-translate-y-1 hover:border-jade-500/35 hover:shadow-[0_22px_58px_rgba(47,111,115,0.15)]">
      <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-jade-500/8" aria-hidden="true" />
      <div className="mb-6 flex h-13 w-13 items-center justify-center rounded-2xl border border-jade-500/22 bg-jade-500/10 text-jade-500 transition group-hover:scale-105 group-hover:bg-jade-500/14">
        <Icon size={24} aria-hidden="true" />
      </div>
      <h3 className="text-xl font-semibold text-ink-950">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-700">{description}</p>
      <p className="mt-5 border-t border-bronze-500/18 pt-4 text-sm leading-7 text-slate-600">
        {detail}
      </p>
    </article>
  );
}
