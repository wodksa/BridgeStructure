import { Bot, BrainCircuit, CheckCircle2 } from "lucide-react";
import AITutorPanel from "../components/ai/AITutorPanel";

export default function AiTutorPage() {
  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.22em] text-bronze-300">
                <Bot size={17} aria-hidden="true" />
                AI 教学舱
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">AI 古桥助教</h1>
              <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
                支持本地 Mock、OpenAI-Compatible 与 Anthropic-Compatible 三种模式，围绕中国古桥、赵州桥结构、敞肩拱、拱桥受力与古桥修复进行分层讲解和教学问答。未配置 API Key 时会自动使用本地教学示例回复。
              </p>
            </div>
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-jade-300/12 text-jade-300">
                  <BrainCircuit size={22} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-rice-100">安全代理调用</p>
                  <p className="mt-1 text-xs text-slate-300">API Key 只读取服务端环境变量</p>
                </div>
              </div>
              <p className="mt-4 flex gap-2 text-sm leading-7 text-slate-300">
                <CheckCircle2 className="mt-1 shrink-0 text-jade-300" size={16} aria-hidden="true" />
                AI回答用于学习辅助，关键结论以课程内容和教师审核为准。
              </p>
            </div>
          </div>
        </div>

        <AITutorPanel
          mode="page"
          className="mt-7"
          context={{
            source: "ai-page",
            topic: "赵州桥结构与古桥保护综合问答",
          }}
        />
      </div>
    </section>
  );
}
