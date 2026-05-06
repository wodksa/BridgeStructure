import {
  Activity,
  BookOpen,
  Bot,
  Boxes,
  ClipboardCheck,
  FileText,
  Home,
  Wrench,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const navItems = [
  { label: "首页", path: "/", icon: Home, end: true },
  { label: "课程", path: "/course", icon: BookOpen },
  { label: "3D拆解", path: "/bridge/zhaozhou", icon: Boxes },
  { label: "受力实验", path: "/lab/force", icon: Activity },
  { label: "AI助教", path: "/ai-tutor", icon: Bot },
  { label: "修复探究", path: "/lab/repair", icon: Wrench },
  { label: "测评", path: "/quiz", icon: ClipboardCheck },
  { label: "学习记录", path: "/report", icon: FileText },
];

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-bronze-300/18 bg-ink-950/90 text-rice-100 shadow-[0_18px_42px_rgba(15,23,42,0.22)] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <NavLink to="/" end className="group flex items-center gap-3">
          <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-bronze-300/40 bg-bronze-300/12 text-lg font-semibold text-bronze-300 shadow-bronze">
            <span className="absolute inset-x-2 bottom-2 h-3 rounded-t-full border border-bronze-300/40 border-b-0" />
            桥
          </span>
          <span className="min-w-fit leading-tight">
            <span className="block text-base font-semibold tracking-wide text-rice-100">桥构智课</span>
            <span className="hidden text-xs text-slate-300 sm:block">AI驱动的古桥结构教学平台</span>
          </span>
        </NavLink>

        <div className="scrollbar-none flex items-center gap-1 overflow-x-auto rounded-2xl border border-rice-100/10 bg-rice-100/7 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  [
                    "flex min-w-fit items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition duration-200",
                    isActive
                      ? "bg-rice-100 text-ink-950 shadow-bronze"
                      : "text-slate-200 hover:bg-rice-100/10 hover:text-rice-100",
                  ].join(" ")
                }
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
