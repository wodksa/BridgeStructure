import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Clock3,
  Compass,
  FlaskConical,
  Layers3,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";
import GlassPanel from "../components/ui/GlassPanel";
import LessonCard from "../components/ui/LessonCard";
import ProgressRing from "../components/ui/ProgressRing";
import { learningPath, lessons, recommendedTasks, teachingObjectives } from "../data/lessons";
import { getLessonProgressRecord, getLessonStatusLabel, useLearningState } from "../store/learningStore";

const courseCategories = ["桥梁认知", "结构拆解", "病害分析", "修复设计", "AI测评"];

const lessonMeta = [
  { stage: "桥梁认知", difficulty: "入门", tag: "历史类型" },
  { stage: "结构拆解", difficulty: "核心", tag: "古桥结构" },
  { stage: "实验探究", difficulty: "进阶", tag: "受力路径" },
  { stage: "修复设计", difficulty: "探究", tag: "保护原则" },
  { stage: "AI测评", difficulty: "反馈", tag: "学习记录" },
];

export default function CoursePage() {
  const { state, overallProgress } = useLearningState();
  const syncedLessons = lessons.map((lesson) => {
    const progressRecord = getLessonProgressRecord(state, lesson.id);
    return {
      lesson: {
        ...lesson,
        status: progressRecord.status,
      },
      progressRecord,
    };
  });
  const activeLesson = syncedLessons.find((item) => item.progressRecord.progress > 0 && item.progressRecord.progress < 100);
  const nextLesson = activeLesson ?? syncedLessons.find((item) => item.progressRecord.progress === 0) ?? syncedLessons[0]!;

  return (
    <section className="page-surface px-4 pb-20 pt-36 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
          <div>
            <p className="inline-flex items-center rounded-full border border-jade-500/20 bg-jade-500/10 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-jade-500">
              课程总览
            </p>
            <h1 className="arch-line mt-4 text-3xl font-semibold leading-tight text-ink-950 md:text-4xl">
              五课结构支撑完整古桥结构学习闭环
            </h1>
            <p className="mt-6 max-w-3xl leading-8 text-slate-600">
              课程以赵州桥为核心案例，把历史导入、结构讲授、可视化实验、AI探究与测评反馈串联为一条清晰的学习路径。
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {courseCategories.map((category) => (
                <span
                  key={category}
                  className="rounded-full border border-bronze-500/24 bg-bronze-500/10 px-3 py-1.5 text-sm font-medium text-ink-800"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
          <GlassPanel className="p-5">
            <ProgressRing value={overallProgress} label="当前进度" />
          </GlassPanel>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="ink-panel rounded-2xl p-6 text-rice-100">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-bronze-300/14 text-bronze-300">
                <Target size={21} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm text-slate-300">教学目标</p>
                <h2 className="text-xl font-semibold">从文化认知走向结构解释</h2>
              </div>
            </div>
            <div className="mt-6 grid gap-3">
              {teachingObjectives.map((objective) => (
                <div
                  key={objective}
                  className="flex gap-3 rounded-xl border border-rice-100/12 bg-rice-100/8 p-3 text-sm leading-7 text-slate-200"
                >
                  <CheckCircle2 className="mt-1 shrink-0 text-jade-300" size={17} aria-hidden="true" />
                  <span>{objective}</span>
                </div>
              ))}
            </div>
          </div>

          <GlassPanel className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-jade-500/10 text-jade-500">
                <Compass size={21} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm text-slate-500">学习路径</p>
                <h2 className="text-xl font-semibold text-ink-950">四段式进入核心能力</h2>
              </div>
            </div>
            <div className="mt-6 grid gap-4">
              {learningPath.map((item, index) => (
                <Link
                  key={item.title}
                  to={item.route}
                  className="group grid gap-3 rounded-2xl border border-bronze-500/18 bg-rice-50/76 p-4 transition hover:-translate-y-0.5 hover:border-jade-500/34 md:grid-cols-[auto_1fr_auto] md:items-center"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-950 text-sm font-semibold text-rice-100">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-semibold text-ink-950">{item.title}</span>
                    <span className="mt-1 block text-sm leading-7 text-slate-600">{item.description}</span>
                  </span>
                  <ArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-jade-500" size={19} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </GlassPanel>
        </div>

        <div className="mt-16">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-jade-500/20 bg-jade-500/10 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-jade-500">
              课程章节
            </p>
            <h2 className="arch-line mt-4 text-3xl font-semibold leading-tight text-ink-950 md:text-4xl">
              精细化教学模块卡片
            </h2>
            <p className="mt-6 leading-8 text-slate-600">
              每张课程卡片只显示当前浏览器真实触发过的学习进度。没有进入或操作过的课程保持“未开始”，不预置完成状态。
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {syncedLessons.map(({ lesson, progressRecord }, index) => (
              <div key={lesson.id} className="grid gap-3">
                <div className="rounded-2xl border border-bronze-500/20 bg-ink-950 p-4 text-rice-100 shadow-glow">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
                    <span>{lessonMeta[index].stage}</span>
                    <span className="rounded-full bg-bronze-300/12 px-2 py-1 text-bronze-300">
                      {lessonMeta[index].difficulty}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-rice-100/12 bg-rice-100/8 px-2.5 py-1 text-xs text-slate-200">
                      <Clock3 size={13} aria-hidden="true" />
                      {lesson.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-rice-100/12 bg-rice-100/8 px-2.5 py-1 text-xs text-slate-200">
                      <BookMarked size={13} aria-hidden="true" />
                      {lessonMeta[index].tag}
                    </span>
                  </div>
                </div>
                <LessonCard lesson={lesson} index={index} progressRecord={progressRecord} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <GlassPanel className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-bronze-500/12 text-bronze-500">
                <Layers3 size={21} aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold text-ink-950">推荐学习任务</h2>
            </div>
            <div className="mt-5 grid gap-3">
              {recommendedTasks.map((task, index) => (
                <div key={task} className="flex gap-3 rounded-2xl border border-bronze-500/18 bg-rice-50/76 p-4 text-sm leading-7 text-slate-700">
                  <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-jade-500/12 text-xs font-semibold text-jade-500">
                    {index + 1}
                  </span>
                  <span>{task}</span>
                </div>
              ))}
            </div>
          </GlassPanel>

          <div className="ink-panel rounded-2xl p-6 text-rice-100">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-jade-300/12 text-jade-300">
                <FlaskConical size={21} aria-hidden="true" />
              </span>
              <h2 className="text-xl font-semibold">下一步建议</h2>
            </div>
            <p className="mt-5 leading-8 text-slate-300">
              {overallProgress === 0
                ? "当前浏览器还没有学习记录。建议从第一课开始，进入课程后系统会记录真实学习进度。"
                : `当前建议继续“${nextLesson.lesson.title}”，状态为${getLessonStatusLabel(nextLesson.progressRecord.status)}，进度 ${nextLesson.progressRecord.progress}%。`}
            </p>
            <Link to={nextLesson.lesson.route} className="btn-primary mt-6 px-4 py-3 text-sm">
              {overallProgress === 0 ? "开始第一课" : "继续真实进度"}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
