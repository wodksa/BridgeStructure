import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

type NextStepCardProps = {
  title: string;
  description: string;
  to: string;
  actionLabel: string;
};

export default function NextStepCard({ title, description, to, actionLabel }: NextStepCardProps) {
  return (
    <div className="rounded-2xl border border-jade-500/18 bg-jade-500/10 p-5">
      <p className="text-sm font-semibold tracking-[0.16em] text-jade-600">下一步学习建议</p>
      <h3 className="mt-2 text-xl font-semibold text-ink-950">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-700">{description}</p>
      <Link to={to} className="btn-primary mt-4 px-4 py-3 text-sm">
        {actionLabel}
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}
