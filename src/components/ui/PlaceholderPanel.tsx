import { ArrowRight, CheckCircle2, Layers3 } from "lucide-react";
import { Link } from "react-router-dom";

type PlaceholderPanelProps = {
  title: string;
  description: string;
  focus: string[];
};

export default function PlaceholderPanel({ title, description, focus }: PlaceholderPanelProps) {
  return (
    <section className="page-surface min-h-screen px-4 pb-20 pt-36 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
            <div>
              <p className="text-sm font-semibold tracking-[0.22em] text-bronze-300">教学模块</p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">{description}</p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-bronze-300/28 bg-bronze-300/12 text-bronze-300">
                <Layers3 size={26} aria-hidden="true" />
              </div>
              <p className="mt-5 text-sm leading-7 text-slate-300">
                当前页面保持为系统教学模块入口，视觉统一为新中式科技教育平台风格。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {focus.map((item) => (
            <div key={item} className="rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
              <CheckCircle2 className="text-jade-500" size={20} aria-hidden="true" />
              <p className="mt-4 text-sm leading-7 text-slate-700">{item}</p>
            </div>
          ))}
        </div>

        <Link to="/course" className="btn-primary mt-8 px-5 py-3 text-sm">
          返回课程总览
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
