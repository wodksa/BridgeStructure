import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  aside?: ReactNode;
};

export default function PageHeader({ eyebrow, title, description, icon: Icon, aside }: PageHeaderProps) {
  return (
    <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-bronze-300">
            {Icon ? <Icon size={17} aria-hidden="true" /> : null}
            {eyebrow}
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">{description}</p>
        </div>
        {aside ? <div>{aside}</div> : null}
      </div>
    </div>
  );
}
