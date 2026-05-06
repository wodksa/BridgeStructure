import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatRecordTime, getLessonStatusLabel } from "../../store/learningStore";
import type { Lesson, LessonProgressRecord } from "../../types";

const statusStyles: Record<Lesson["status"], string> = {
  completed: "bg-jade-500/12 text-jade-500 border-jade-500/24",
  "in-progress": "bg-bronze-500/14 text-bronze-500 border-bronze-500/28",
  "not-started": "bg-slate-500/8 text-slate-600 border-slate-500/16",
};

type LessonCardProps = {
  lesson: Lesson;
  index: number;
  progressRecord: LessonProgressRecord;
};

export default function LessonCard({ lesson, index, progressRecord }: LessonCardProps) {
  const statusLabel = getLessonStatusLabel(lesson.status);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-bronze-500/22 bg-rice-50/92 p-5 shadow-[0_16px_42px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:border-jade-500/32 hover:shadow-[0_24px_60px_rgba(47,111,115,0.13)]">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-jade-500 via-bronze-500 to-jade-300" aria-hidden="true" />
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-sm font-semibold text-rice-100 shadow-glow">
          {String(index + 1).padStart(2, "0")}
        </div>
        <span className={`rounded-md border px-2.5 py-1 text-xs ${statusStyles[lesson.status]}`}>
          {statusLabel}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-semibold text-ink-950">{lesson.title}</h3>
      <p className="mt-1 text-sm text-slate-600">{lesson.subtitle}</p>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
        <Clock3 size={16} aria-hidden="true" />
        <span>{lesson.duration}</span>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {lesson.keyPoints.slice(0, 3).map((point) => (
          <span key={point} className="rounded-full bg-jade-500/10 px-2.5 py-1 text-xs text-jade-500">
            {point}
          </span>
        ))}
      </div>
      {progressRecord.progress > 0 ? (
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>真实进度</span>
            <span>{progressRecord.progress}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80">
            <div className="h-full rounded-full bg-jade-500 transition-all" style={{ width: `${progressRecord.progress}%` }} />
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            {progressRecord.status === "completed"
              ? `完成时间：${formatRecordTime(progressRecord.completedAt)}`
              : `最近学习：${formatRecordTime(progressRecord.lastActiveAt)}`}
          </p>
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-slate-500/12 bg-slate-500/6 px-3 py-2 text-xs text-slate-500">
          未开始
        </p>
      )}
      <Link
        to={lesson.route}
        className="btn-ghost mt-5 px-3 py-2 text-sm"
      >
        进入课程
        <ArrowRight className="transition group-hover:translate-x-1" size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}
