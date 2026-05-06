import {
  Activity,
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  Cuboid,
  FileText,
  Layers3,
  PlayCircle,
  ScanLine,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import AuroraBridgeBackground from "../components/effects/AuroraBridgeBackground";
import GlassGlowCard from "../components/effects/GlassGlowCard";
import FeatureCard from "../components/ui/FeatureCard";
import SectionTitle from "../components/ui/SectionTitle";
import { capabilityTags, coreFeatures } from "../data/site";

const featureIcons = [Bot, Cuboid, Activity, FileText];

const learningFlow = [
  { step: "01", title: "课程导入", detail: "从古桥类型与赵州桥案例建立学习情境。" },
  { step: "02", title: "结构拆解", detail: "在 3D 实验台中识别桥面、栏杆、桥墩等部件。" },
  { step: "03", title: "实验探究", detail: "用受力路径与参数选择理解拱桥传力方向。" },
  { step: "04", title: "AI反馈", detail: "通过助教答疑、修复推演和测评报告完成闭环。" },
];

const highlights = [
  { title: "数字孪生实验台", description: "把 GLB 桥梁模型转化为可点击、可拆解、可讲解的课堂对象。", icon: Layers3 },
  { title: "AI 教学伴随", description: "AI 不独立存在，而是嵌入课程讲解、修复探究与学习反馈。", icon: BrainCircuit },
  { title: "结构工程视角", description: "从部件、受力、病害、修复四个层次组织古桥结构认知。", icon: ScanLine },
  { title: "真实记录闭环", description: "课程学习、实验观察、练习测评与本机学习记录相互衔接。", icon: CheckCircle2 },
];

export default function HomePage() {
  return (
    <>
      <section className="museum-grid section-band-dark relative min-h-[92vh] overflow-hidden px-4 pb-24 pt-36 text-rice-100 sm:px-6 lg:px-8">
        <AuroraBridgeBackground />
        <div className="hero-bridge" aria-hidden="true" />
        <div className="absolute left-[12%] top-[26%] h-2 w-2 animate-floatNode rounded-full bg-jade-300 shadow-glow" />
        <div className="absolute right-[18%] top-[31%] h-2 w-2 animate-floatNode rounded-full bg-bronze-300 shadow-bronze [animation-delay:900ms]" />
        <div className="force-line left-[10%] top-[42%] w-[32%] animate-pulseLine rotate-6" aria-hidden="true" />
        <div className="force-line right-[8%] top-[56%] w-[36%] animate-pulseLine -rotate-6 [animation-delay:500ms]" aria-hidden="true" />

        <div className="relative z-10 mx-auto grid min-h-[68vh] max-w-7xl gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="animate-fadeUp">
            <div className="flex flex-wrap gap-2">
              {capabilityTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-bronze-300/28 bg-rice-100/8 px-3 py-1.5 text-sm text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-8 text-sm font-semibold tracking-[0.22em] text-bronze-300">
              AI 辅助古桥结构教学
            </p>
            <h1 className="mt-4 max-w-5xl text-5xl font-semibold leading-tight text-rice-100 md:text-7xl">
              桥构智课：AI 驱动的中国古代桥梁结构可视化教学平台
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-9 text-slate-300">
              以赵州桥为核心案例，通过 AI 助教、3D 结构拆解、受力可视化实验与我的学习记录，帮助学习者理解中国古代桥梁的结构智慧与工程价值。
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/course" className="btn-primary px-6 py-3">
                <PlayCircle size={20} aria-hidden="true" />
                开始学习
              </Link>
              <Link to="/bridge/zhaozhou" className="btn-secondary px-6 py-3">
                <Cuboid size={20} aria-hidden="true" />
                进入结构实验台
              </Link>
            </div>
          </div>

          <div className="relative hidden min-h-[520px] lg:block">
            <div className="absolute inset-0 rounded-[2rem] border border-bronze-300/24 bg-rice-100/7 backdrop-blur-xl" />
            <div className="absolute left-8 right-8 top-10 rounded-2xl border border-rice-100/14 bg-ink-950/72 p-5 shadow-glow">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-bronze-300">数字孪生课堂</span>
                <Sparkles className="text-jade-300" size={19} aria-hidden="true" />
              </div>
              <div className="mt-8 h-40 rounded-t-[10rem] border-[18px] border-bronze-300/55 border-b-0" />
              <div className="-mt-3 h-3 rounded-full bg-gradient-to-r from-transparent via-rice-100/70 to-transparent" />
              <div className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-slate-300">
                {["桥面", "栏杆", "桥墩"].map((label) => (
                  <span key={label} className="rounded-xl border border-rice-100/12 bg-rice-100/8 py-2">
                    {label}
                  </span>
                ))}
              </div>
            </div>
            <div className="absolute bottom-12 left-4 right-16 grid gap-3">
              {["AI讲解已就绪", "结构部件可拆解", "受力路径可追踪"].map((item, index) => (
                <div
                  key={item}
                  className="ml-auto flex w-[78%] items-center gap-3 rounded-2xl border border-rice-100/14 bg-rice-100/10 px-4 py-3 text-sm text-slate-200 backdrop-blur"
                  style={{ marginRight: `${index * 34}px` }}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-jade-300 shadow-glow" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-surface px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative z-10 mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="核心能力"
            title="围绕古桥结构教学闭环组织功能"
            description="平台不是古桥旅游展示页，而是把课程导入、3D结构拆解、受力实验、AI助教、修复探究和学习反馈串联成可学习、可评价的微课平台。"
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {coreFeatures.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                title={feature.title}
                description={feature.description}
                detail={feature.detail}
                icon={featureIcons[index]}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-rice-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionTitle
            eyebrow="学习路径"
            title="从看见古桥到解释结构智慧"
            description="每一步都对应一个真实学习任务，学习者进入首页后即可理解系统如何使用、为什么服务教学。"
          />
          <div className="mt-12 grid gap-4 lg:grid-cols-4">
            {learningFlow.map((item) => (
              <article key={item.step} className="glass-panel rounded-2xl p-5">
                <span className="text-sm font-semibold text-bronze-500">{item.step}</span>
                <h3 className="mt-4 text-xl font-semibold text-ink-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band-dark px-4 py-20 text-rice-100 sm:px-6 lg:px-8">
        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <SectionTitle
            eyebrow="功能能力"
            title="古桥文化、结构工程与 AI 教学的统一表达"
            description="视觉上保留新中式与数字博物馆气质，交互上聚焦结构拆解、实验观察和学习反馈，让课堂学习路径更清晰。"
            tone="light"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <GlassGlowCard key={item.title} className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5 backdrop-blur">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-bronze-300/28 bg-bronze-300/12 text-bronze-300">
                    <Icon size={21} aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-rice-100">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
                </GlassGlowCard>
              );
            })}
          </div>
          <Link to="/course" className="btn-primary w-fit px-5 py-3 lg:col-start-2">
            查看完整课程闭环
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
