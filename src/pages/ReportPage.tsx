import {
  ArrowRight,
  Bot,
  Box,
  ClipboardList,
  FileText,
  Printer,
  RefreshCcw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import InkWaveBackground from "../components/effects/InkWaveBackground";
import PageHeader from "../components/ui/PageHeader";
import ProgressBar from "../components/ui/ProgressBar";
import StatCard from "../components/ui/StatCard";
import { bridgePartConfig } from "../data/bridgeParts";
import { lessons } from "../data/lessons";
import {
  formatRecordTime,
  getLessonProgressRecord,
  getLessonStatusLabel,
  resetLearningState,
  useLearningState,
} from "../store/learningStore";

function EmptyState({ text, to, action }: { text: string; to: string; action: string }) {
  return (
    <div className="rounded-2xl border border-slate-500/14 bg-slate-500/6 p-4 text-sm leading-7 text-slate-600">
      <p>{text}</p>
      <Link to={to} className="btn-ghost mt-3 px-3 py-2 text-xs">
        {action}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function ReportPage() {
  const { state, overallProgress } = useLearningState();
  const lessonRecords = lessons.map((lesson) => ({
    lesson,
    record: getLessonProgressRecord(state, lesson.id),
  }));
  const finishedLessons = lessonRecords.filter((item) => item.record.status === "completed");
  const activeLessons = lessonRecords.filter((item) => item.record.status === "in-progress");
  const clickedPartNames = state.structureLab.clickedParts.map((partId) => bridgePartConfig[partId as keyof typeof bridgePartConfig]?.name ?? partId);
  const hasAnyRecord =
    overallProgress > 0 ||
    state.structureLab.visited ||
    state.forceLab.visited ||
    state.repairLab.visited ||
    state.quiz.hasStarted ||
    state.aiTutor.questionCount > 0;

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <InkWaveBackground className="opacity-60" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <PageHeader
          eyebrow="本机真实学习记录"
          title="我的学习记录"
          description="本页只展示当前浏览器中真实发生过的课程访问、实验操作、测评结果和AI提问。没有数据时显示空状态，不生成模拟报告。"
          icon={FileText}
          aside={
            <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-5">
              <p className="text-sm text-slate-300">记录来源</p>
              <p className="mt-2 text-2xl font-semibold text-rice-100">localStorage</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">完整学习记录保存在本机浏览器，可随时清空。</p>
            </div>
          }
        />

        <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="课程综合进度" value={`${overallProgress}%`} description="由本机课程记录计算。" icon={Sparkles} />
          <StatCard label="已完成课程" value={`${finishedLessons.length}/${lessons.length}`} description="只统计点击完成或任务完成的课程。" icon={FileText} />
          <StatCard
            label="最近测评"
            value={state.quiz.score === null ? "暂无" : `${state.quiz.score}/${state.quiz.total}`}
            description={state.quiz.completedAt ? `完成于 ${formatRecordTime(state.quiz.completedAt)}` : "暂无测评记录，请先完成练习。"}
            icon={ClipboardList}
          />
          <StatCard
            label="AI提问次数"
            value={state.aiTutor.questionCount}
            description={state.aiTutor.lastAskedAt ? `最近提问 ${formatRecordTime(state.aiTutor.lastAskedAt)}` : "暂无 AI 提问记录，请先向 AI 助教提问。"}
            icon={Bot}
          />
        </div>

        {!hasAnyRecord ? (
          <div className="mt-7 rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-8 text-center shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">暂无学习记录</p>
            <h2 className="mt-3 text-2xl font-semibold text-ink-950">请先从课程总览开始学习</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              系统不会预置课程进度、错题或实验完成情况。进入课程和实验后，本页会自动汇总真实操作。
            </p>
            <Link to="/course" className="btn-primary mt-6 px-4 py-3 text-sm">
              进入课程总览
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">课程记录</p>
            <h2 className="mt-2 text-2xl font-semibold text-ink-950">课程状态来自真实访问与完成操作</h2>
            <div className="mt-6 grid gap-4">
              {lessonRecords.map(({ lesson, record }) => (
                <div key={lesson.id}>
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-ink-950">{lesson.title}</p>
                      <p className="text-sm text-slate-500">{getLessonStatusLabel(record.status)}</p>
                    </div>
                    <p className="text-sm text-slate-500">
                      {record.completedAt
                        ? `完成时间：${formatRecordTime(record.completedAt)}`
                        : record.lastActiveAt
                          ? `最近学习：${formatRecordTime(record.lastActiveAt)}`
                          : "未开始"}
                    </p>
                  </div>
                  {record.progress > 0 ? (
                    <ProgressBar label="真实进度" value={record.progress} tone={record.progress >= 100 ? "jade" : "bronze"} />
                  ) : (
                    <div className="mt-2 h-2 rounded-full bg-slate-200/80" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100">
            <p className="text-sm font-semibold tracking-[0.16em] text-bronze-300">学习概览</p>
            <div className="mt-5 grid gap-4 text-sm leading-7 text-slate-300">
              <div>
                <p className="font-semibold text-rice-100">已完成课程</p>
                <p>{finishedLessons.length ? finishedLessons.map((item) => item.lesson.title).join("、") : "暂无已完成课程。"}</p>
              </div>
              <div>
                <p className="font-semibold text-rice-100">正在学习课程</p>
                <p>{activeLessons.length ? activeLessons.map((item) => item.lesson.title).join("、") : "暂无正在学习课程。"}</p>
              </div>
              <div>
                <p className="font-semibold text-rice-100">最后学习时间</p>
                <p>{state.lastActiveAt ? formatRecordTime(state.lastActiveAt) : "暂无记录。"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-3">
          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
              <Box size={16} aria-hidden="true" />
              结构拆解记录
            </p>
            {state.structureLab.visited ? (
              <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700">
                <p>点击过的部件：{clickedPartNames.length ? clickedPartNames.join("、") : "暂未点击部件"}</p>
                <p>拆解：{state.structureLab.exploded ? "已点击" : "未点击"}；复原：{state.structureLab.restored ? "已点击" : "未点击"}</p>
                <p>结构学习任务：{state.structureLab.completed ? "已完成" : "未完成"}</p>
              </div>
            ) : (
              <EmptyState text="暂无结构拆解记录，请先进入 3D 结构拆解。" to="/bridge/zhaozhou" action="进入3D拆解" />
            )}
          </div>

          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">受力实验记录</p>
            {state.forceLab.visited ? (
              <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700">
                <p>调整荷载：{state.forceLab.changedLoad ? "已完成" : "未完成"}</p>
                <p>切换桥型：{state.forceLab.changedBridgeType ? "已完成" : "未完成"}</p>
                <p>开始模拟：{state.forceLab.startedSimulation ? "已完成" : "未完成"}</p>
                <p>完成思考题：{state.forceLab.answeredQuestions ? "已完成" : "未完成"}</p>
              </div>
            ) : (
              <EmptyState text="暂无受力实验记录，请先完成一次受力实验。" to="/experiment/force" action="进入受力实验" />
            )}
          </div>

          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">修复探究记录</p>
            {state.repairLab.visited ? (
              <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700">
                <p>选择过的病害：{state.repairLab.selectedDamageTypes.length ? state.repairLab.selectedDamageTypes.join("、") : "暂未选择病害点"}</p>
                <p>生成建议：{state.repairLab.generatedAdvice ? "已生成" : "未生成"}</p>
                <p>探究任务：{state.repairLab.completed ? "已完成" : "未完成"}</p>
              </div>
            ) : (
              <EmptyState text="暂无修复探究记录，请先进入 AI 虚拟修复探究。" to="/repair-lab" action="进入修复探究" />
            )}
          </div>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-bronze-500">测评记录</p>
            {state.quiz.completedAt ? (
              <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700">
                <p>练习模式：{state.quiz.mode === "ai" ? "AI生成练习" : "本地题库练习"}</p>
                <p>题目范围：{state.quiz.topic ?? "综合复习"}</p>
                <p>最近一次测评分数：{state.quiz.score}/{state.quiz.total}</p>
                <p>错题知识点：{state.quiz.weakKnowledgePoints.length ? state.quiz.weakKnowledgePoints.join("、") : "本次暂无错题知识点。"}</p>
              </div>
            ) : (
              <EmptyState text="暂无测评记录，请先完成练习。" to="/quiz" action="进入练习测评" />
            )}
          </div>

          <div className="rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <p className="text-sm font-semibold tracking-[0.16em] text-jade-500">AI助教记录</p>
            {state.aiTutor.questionCount > 0 ? (
              <div className="mt-5 grid gap-3 text-sm leading-7 text-slate-700">
                <p>AI 助教提问次数：{state.aiTutor.questionCount}</p>
                <p>最近提问时间：{formatRecordTime(state.aiTutor.lastAskedAt)}</p>
                <div>
                  <p className="font-semibold text-ink-950">最近问题</p>
                  <ol className="mt-2 list-decimal space-y-1 pl-5">
                    {state.aiTutor.recentQuestions.map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ol>
                </div>
              </div>
            ) : (
              <EmptyState text="暂无 AI 提问记录，请先向 AI 助教提问。" to="/ai-tutor" action="打开AI助教" />
            )}
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-4 shadow-[0_16px_42px_rgba(15,23,42,0.08)] sm:flex-row sm:flex-wrap">
          <button type="button" onClick={() => window.print()} className="btn-secondary px-4 py-3 text-sm">
            <Printer size={16} aria-hidden="true" />
            打印记录
          </button>
          <button type="button" onClick={resetLearningState} className="btn-ghost px-4 py-3 text-sm">
            <RotateCcw size={16} aria-hidden="true" />
            清空本机学习记录
          </button>
          <Link to="/course" className="btn-primary px-4 py-3 text-sm">
            返回课程
            <RefreshCcw size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
