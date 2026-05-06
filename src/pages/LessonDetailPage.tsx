import { ArrowLeft, ArrowRight, Bot, BookOpen, Clock3, FlaskConical, Target } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import AITutorPanel from "../components/ai/AITutorPanel";
import GlassPanel from "../components/ui/GlassPanel";
import { getBridgeById } from "../data/bridges";
import { getLessonById, getLessonIndex, lessons } from "../data/lessons";
import {
  completeLesson,
  formatRecordTime,
  getLessonProgressRecord,
  getLessonStatusLabel,
  recordLessonVisit,
  useLearningState,
} from "../store/learningStore";

function getPracticeRoute(lessonId: string) {
  const practiceRoutes: Record<string, string> = {
    intro: "/lab/structure",
    structure: "/lab/structure",
    force: "/lab/force",
    repair: "/repair-lab",
    report: "/quiz",
  };

  return practiceRoutes[lessonId] ?? "/course";
}

function getMediaLabel(mediaType?: string) {
  if (mediaType === "experiment") {
    return "实验导向";
  }

  if (mediaType === "3d") {
    return "结构观察";
  }

  if (mediaType === "ai") {
    return "AI辅助";
  }

  if (mediaType === "repair") {
    return "修复探究";
  }

  if (mediaType === "quiz") {
    return "测评反馈";
  }

  return "知识讲授";
}

export default function LessonDetailPage() {
  const { id } = useParams();
  const lesson = getLessonById(id);
  const lessonIndex = getLessonIndex(id);
  const { state } = useLearningState();

  const relatedBridge = lesson ? getBridgeById(lesson.relatedBridgeId) : undefined;
  const previousLesson = lessonIndex > 0 ? lessons[lessonIndex - 1] : undefined;
  const nextLesson = lessonIndex >= 0 && lessonIndex < lessons.length - 1 ? lessons[lessonIndex + 1] : undefined;
  const progressRecord = lesson ? getLessonProgressRecord(state, lesson.id) : null;
  const progress = progressRecord?.progress ?? 0;
  const status = progressRecord ? getLessonStatusLabel(progressRecord.status) : "未开始";

  useEffect(() => {
    if (lesson) {
      recordLessonVisit(lesson.id);
    }
  }, [lesson]);

  if (!lesson) {
    return (
      <section className="page-surface min-h-screen px-4 pb-20 pt-36 sm:px-6 lg:px-8">
        <div className="relative z-10 mx-auto max-w-4xl">
          <GlassPanel className="p-8">
            <p className="text-sm font-semibold text-jade-500">课程未找到</p>
            <h1 className="mt-3 text-3xl font-semibold text-ink-950">没有找到对应课程</h1>
            <p className="mt-4 leading-8 text-slate-600">请返回课程总览，选择已有的五课学习内容。</p>
            <Link to="/course" className="btn-primary mt-6 px-4 py-3 text-sm">
              返回课程总览
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </GlassPanel>
        </div>
      </section>
    );
  }

  return (
    <section className="page-surface px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="ink-panel rounded-[1.75rem] p-6 text-rice-100 md:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-end">
            <div>
              <Link
                to="/course"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-bronze-300"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                返回课程总览
              </Link>
              <p className="mt-7 text-sm font-semibold tracking-[0.22em] text-bronze-300">微课学习页</p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{lesson.title}</h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">{lesson.subtitle}</p>
            </div>
            <div className="grid gap-3 rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">学习状态</span>
                <span className="rounded-full bg-bronze-300/14 px-2.5 py-1 text-bronze-300">{status}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-rice-100/14">
                <div className="h-full rounded-full bg-jade-300 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>本地进度</span>
                <span>{progress}%</span>
              </div>
              {progressRecord?.lastActiveAt ? (
                <div className="text-sm text-slate-300">最近学习：{formatRecordTime(progressRecord.lastActiveAt)}</div>
              ) : null}
              {progressRecord?.completedAt ? (
                <div className="text-sm text-slate-300">完成时间：{formatRecordTime(progressRecord.completedAt)}</div>
              ) : null}
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <Clock3 size={16} aria-hidden="true" />
                <span>预计时长：{lesson.duration}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-7 grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)_310px]">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <GlassPanel className="p-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-ink-950">
                <BookOpen size={18} aria-hidden="true" />
                课程章节导航
              </h2>
              <div className="mt-4 grid gap-2">
                {lessons.map((item, index) => {
                  const isActive = item.id === lesson.id;
                  return (
                    <Link
                      key={item.id}
                      to={item.route}
                      className={[
                        "rounded-2xl border px-3 py-3 text-sm transition",
                        isActive
                          ? "border-jade-500/34 bg-jade-500/12 text-ink-950"
                          : "border-bronze-500/16 bg-rice-50/72 text-slate-700 hover:border-jade-500/26 hover:text-ink-950",
                      ].join(" ")}
                    >
                      <span className="block text-xs text-slate-500">第{index + 1}课</span>
                      <span className="mt-1 block font-semibold">{item.title.replace(/^第.课：/, "")}</span>
                    </Link>
                  );
                })}
              </div>
            </GlassPanel>
          </aside>

          <article className="grid gap-5">
            <GlassPanel className="p-6">
              <p className="text-sm font-semibold text-jade-500">课程内容</p>
              <h2 className="mt-2 text-2xl font-semibold text-ink-950">{lesson.subtitle}</h2>
              {relatedBridge ? (
                <div className="mt-5 rounded-2xl border border-bronze-500/22 bg-bronze-500/10 p-4">
                  <p className="text-sm font-semibold text-ink-950">关联案例：{relatedBridge.name}</p>
                  <p className="mt-2 text-sm leading-7 text-slate-700">{relatedBridge.shortIntro}</p>
                </div>
              ) : null}
            </GlassPanel>

            {lesson.sections.map((section, index) => (
              <section key={section.heading} className="rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-950 text-sm font-semibold text-rice-100">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.16em] text-jade-500">{getMediaLabel(section.mediaType)}</p>
                    <h3 className="mt-2 text-xl font-semibold text-ink-950">{section.heading}</h3>
                    <p className="mt-3 leading-8 text-slate-700">{section.content}</p>
                  </div>
                </div>
              </section>
            ))}
          </article>

          <aside className="grid gap-5 lg:sticky lg:top-28 lg:self-start">
            <div className="ink-panel rounded-2xl p-5 text-rice-100">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Target size={18} aria-hidden="true" />
                学习目标
              </h2>
              <div className="mt-4 grid gap-2">
                {lesson.objectives.map((objective) => (
                  <p key={objective} className="rounded-xl border border-rice-100/12 bg-rice-100/8 p-3 text-sm leading-7 text-slate-300">
                    {objective}
                  </p>
                ))}
              </div>
            </div>

            <GlassPanel className="p-5">
              <h2 className="text-lg font-semibold text-ink-950">重点难点</h2>
              <div className="mt-4">
                <p className="text-sm font-semibold text-jade-500">重点</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {lesson.keyPoints.map((point) => (
                    <span key={point} className="rounded-full bg-jade-500/12 px-2.5 py-1 text-xs text-jade-500">
                      {point}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-bronze-500">难点</p>
                <div className="mt-2 grid gap-2">
                  {lesson.difficulty.map((item) => (
                    <p key={item} className="rounded-xl border border-bronze-500/16 bg-rice-50/72 p-3 text-sm leading-7 text-slate-700">
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            </GlassPanel>

            <div className="rounded-2xl border border-jade-500/20 bg-jade-500/10 p-5">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-950">
                <Bot size={18} aria-hidden="true" />
                AI助教入口
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-700">
                遇到结构、受力或保护问题时，可进入 AI 古桥助教进行分层讲解。真实 API 由服务端代理安全调用，未配置时自动使用本地教学示例。
              </p>
              <Link to="/ai-tutor" className="btn-primary mt-4 px-4 py-3 text-sm">
                打开AI助教
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>

            <GlassPanel className="p-5">
              <h2 className="text-lg font-semibold text-ink-950">真实学习记录</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                进入本课后会记录至少 20% 的真实浏览进度。点击完成按钮后，本课才会写入已完成状态。
              </p>
              <button
                type="button"
                onClick={() => completeLesson(lesson.id)}
                className="btn-primary mt-4 px-3 py-2 text-sm"
              >
                完成本课
              </button>
            </GlassPanel>
          </aside>
        </div>

        <div className="mt-8 grid gap-3 rounded-2xl border border-bronze-500/18 bg-rice-50/90 p-4 shadow-[0_16px_42px_rgba(15,23,42,0.08)] md:grid-cols-3">
          {previousLesson ? (
            <Link to={previousLesson.route} className="btn-ghost px-4 py-3 text-sm">
              <ArrowLeft size={16} aria-hidden="true" />
              上一课
            </Link>
          ) : (
            <span className="inline-flex items-center justify-center rounded-xl border border-slate-500/12 px-4 py-3 text-sm text-slate-400">
              已是第一课
            </span>
          )}
          {nextLesson ? (
            <Link to={nextLesson.route} className="btn-ghost px-4 py-3 text-sm">
              下一课
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <span className="inline-flex items-center justify-center rounded-xl border border-slate-500/12 px-4 py-3 text-sm text-slate-400">
              已是最后一课
            </span>
          )}
          <Link to={getPracticeRoute(lesson.id)} className="btn-primary px-4 py-3 text-sm">
            <FlaskConical size={16} aria-hidden="true" />
            开始实验
          </Link>
        </div>

        <AITutorPanel
          mode="floating"
          context={{
            source: "course",
            lessonId: lesson.id,
            topic: `${lesson.title}：${lesson.subtitle}`,
            progress,
          }}
        />
      </div>
    </section>
  );
}
