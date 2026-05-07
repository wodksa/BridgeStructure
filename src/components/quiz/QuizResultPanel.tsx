import { ArrowRight, Bot, CheckCircle2, RotateCcw, Target, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import type { LearningSuggestion, QuizAttemptRecord } from "../../types";
import AIOutputBox from "../ai/AIOutputBox";
import MarkdownText from "../ai/MarkdownText";

type QuizResultPanelProps = {
  record: QuizAttemptRecord;
  aiSuggestion: LearningSuggestion | null;
  suggestionLoading: boolean;
  onRestart: () => void;
};

function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export default function QuizResultPanel({
  record,
  aiSuggestion,
  suggestionLoading,
  onRestart,
}: QuizResultPanelProps) {
  const reviewItems = Array.from(
    new Map(record.wrongQuestions.map((item) => [item.reviewRoute, item])).values(),
  );

  return (
    <div className="grid gap-6">
      <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <p className="text-sm font-semibold tracking-[0.22em] text-bronze-300">学习诊断报告</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">
              本次测评得分 {record.score}/{record.totalScore}
            </h1>
            <p className="mt-4 max-w-4xl text-lg leading-8 text-slate-300">
              测评不是终点，而是把错题知识点重新连接到课程、实验和AI助教的学习反馈节点。
            </p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
            <p className="text-sm text-slate-300">正确率</p>
            <p className="mt-2 text-5xl font-semibold text-jade-300">{formatPercent(record.correctRate)}</p>
            <p className="mt-3 text-sm leading-7 text-slate-300">学习时间：{Math.max(1, Math.round(record.learningTimeSeconds / 60))} 分钟</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
            <Target size={16} aria-hidden="true" />
            知识点掌握情况
          </p>
          <div className="mt-5 grid gap-4">
            {record.mastery.map((item) => (
              <div key={item.knowledgePoint}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink-950">{item.knowledgePoint}</span>
                  <span className="text-slate-500">
                    {item.correct}/{item.total} · {item.percent}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/70">
                  <div
                    className={[
                      "h-full rounded-full transition-all",
                      item.percent >= 80 ? "bg-jade-500" : item.percent >= 50 ? "bg-bronze-500" : "bg-red-500",
                    ].join(" ")}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-jade-500/18 bg-jade-500/10 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-ink-950">
            <Bot size={16} aria-hidden="true" />
            AI学习建议
          </p>
          {suggestionLoading ? (
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-jade-500/18 bg-white/72 px-4 py-3 text-sm leading-7 text-slate-700">
              <span className="ai-loading-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              正在根据错题知识点生成学习建议...
            </div>
          ) : aiSuggestion ? (
            <AIOutputBox className="mt-4" title={<MarkdownText text={aiSuggestion.summary} className="font-semibold text-ink-950" />}>
              <div>
                <ol className="list-decimal space-y-2 pl-5">
                  {aiSuggestion.actions.map((action) => (
                    <li key={action}>{action}</li>
                  ))}
                </ol>
                <div className="mt-4 flex flex-wrap gap-2">
                  {aiSuggestion.knowledgeTags.map((tag) => (
                    <span key={tag} className="rounded-full bg-jade-500/12 px-2.5 py-1 text-xs text-jade-600">
                      {tag}
                    </span>
                  ))}
                </div>
                {aiSuggestion.aiMeta?.fallbackUsed ? (
                  <p className="mt-4 rounded-xl border border-bronze-500/18 bg-bronze-500/10 p-3 text-xs leading-6 text-slate-700">
                    真实 API 暂不可用，已切换为本地教学示例回复。
                  </p>
                ) : null}
              </div>
            </AIOutputBox>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-bronze-500">
            <XCircle size={16} aria-hidden="true" />
            错题列表
          </p>
          <div className="mt-5 grid gap-3">
            {record.wrongQuestions.length ? (
              record.wrongQuestions.map((item) => (
                <article key={item.id} className="rounded-2xl border border-red-500/14 bg-red-500/6 p-4">
                  <h3 className="text-sm font-semibold leading-7 text-ink-950">{item.stem}</h3>
                  <p className="mt-2 text-xs text-slate-500">知识点：{item.knowledgePoint}</p>
                  <Link to={item.reviewRoute} className="btn-secondary mt-3 px-3 py-2 text-xs">
                    复习：{item.reviewLessonTitle}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              ))
            ) : (
              <p className="rounded-2xl border border-jade-500/18 bg-jade-500/10 p-4 text-sm leading-7 text-slate-700">
                本次没有错题，可以继续进入我的学习记录查看综合表现。
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
            <CheckCircle2 size={16} aria-hidden="true" />
            推荐复习内容
          </p>
          <div className="mt-5 grid gap-3">
            {reviewItems.length ? (
              reviewItems.map((item) => (
                <Link
                  key={item.reviewRoute}
                  to={item.reviewRoute}
                  className="rounded-2xl border border-bronze-500/16 bg-rice-100/70 p-4 text-sm font-semibold text-ink-950 transition hover:border-jade-500/28"
                >
                  {item.reviewLessonTitle}
                  <span className="mt-1 block text-xs font-normal leading-6 text-slate-500">
                    关联知识点：{item.knowledgePoint}
                  </span>
                </Link>
              ))
            ) : (
              <Link to="/report" className="btn-primary w-fit px-4 py-3 text-sm">
                查看学习记录
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          <button type="button" onClick={onRestart} className="btn-ghost mt-5 px-4 py-3 text-sm">
            <RotateCcw size={16} aria-hidden="true" />
            重新测评
          </button>
        </div>
      </div>
    </div>
  );
}
