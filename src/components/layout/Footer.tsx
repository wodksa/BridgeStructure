import { BrainCircuit, Cuboid, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = [
  { label: "课程总览", path: "/course" },
  { label: "3D结构拆解", path: "/bridge/zhaozhou" },
  { label: "AI古桥助教", path: "/ai-tutor" },
  { label: "学习记录", path: "/report" },
];

const footerSignals = [
  { label: "AI辅助教学", icon: BrainCircuit },
  { label: "数字孪生结构", icon: Cuboid },
  { label: "微课学习闭环", icon: GraduationCap },
];

export default function Footer() {
  return (
    <footer className="section-band-dark px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border border-bronze-300/35 bg-bronze-300/12 text-lg font-semibold text-bronze-300">
              桥
            </span>
            <span>
              <span className="block text-lg font-semibold text-rice-100">桥构智课</span>
              <span className="mt-1 block text-sm text-slate-300">面向古桥结构教学的 AI 辅助微课平台</span>
            </span>
          </Link>
          <div className="mt-5 flex flex-wrap gap-2">
            {footerSignals.map((signal) => {
              const Icon = signal.icon;
              return (
                <span
                  key={signal.label}
                  className="inline-flex items-center gap-2 rounded-full border border-rice-100/12 bg-rice-100/8 px-3 py-1.5 text-xs text-slate-200"
                >
                  <Icon size={14} aria-hidden="true" />
                  {signal.label}
                </span>
              );
            })}
          </div>
        </div>

        <nav className="flex flex-wrap gap-2 text-sm" aria-label="页脚导航">
          {footerLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="rounded-xl border border-rice-100/12 bg-rice-100/8 px-4 py-2 text-slate-200 transition hover:border-bronze-300/45 hover:text-bronze-300"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
