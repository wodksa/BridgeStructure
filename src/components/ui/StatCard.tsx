import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  tone?: "light" | "dark";
};

export default function StatCard({ label, value, description, icon: Icon, tone = "light" }: StatCardProps) {
  const dark = tone === "dark";

  return (
    <article
      className={[
        "data-glow-card rounded-2xl border p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]",
        dark ? "border-rice-100/12 bg-rice-100/8 text-rice-100" : "border-bronze-500/18 bg-rice-50/92 text-ink-950",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={dark ? "text-sm text-slate-300" : "text-sm text-slate-500"}>{label}</p>
          <p className="mt-2 text-3xl font-semibold">{value}</p>
        </div>
        {Icon ? (
          <span
            className={[
              "grid h-11 w-11 place-items-center rounded-xl",
              dark ? "bg-jade-300/12 text-jade-300" : "bg-jade-500/12 text-jade-500",
            ].join(" ")}
          >
            <Icon size={20} aria-hidden="true" />
          </span>
        ) : null}
      </div>
      {description ? <p className={dark ? "mt-3 text-sm leading-7 text-slate-300" : "mt-3 text-sm leading-7 text-slate-600"}>{description}</p> : null}
    </article>
  );
}
