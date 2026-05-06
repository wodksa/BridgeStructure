import type { LessonStatus } from "../../types";

type StatusBadgeProps = {
  status: LessonStatus | "已生成" | "待生成" | "已完成" | "进行中";
};

const styles: Record<string, string> = {
  completed: "border-jade-500/24 bg-jade-500/12 text-jade-600",
  "in-progress": "border-bronze-500/28 bg-bronze-500/14 text-bronze-600",
  "not-started": "border-slate-500/16 bg-slate-500/8 text-slate-600",
  已完成: "border-jade-500/24 bg-jade-500/12 text-jade-600",
  学习中: "border-bronze-500/28 bg-bronze-500/14 text-bronze-600",
  未开始: "border-slate-500/16 bg-slate-500/8 text-slate-600",
  已生成: "border-jade-500/24 bg-jade-500/12 text-jade-600",
  待生成: "border-slate-500/16 bg-slate-500/8 text-slate-600",
  进行中: "border-bronze-500/28 bg-bronze-500/14 text-bronze-600",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const label = status === "completed" ? "已完成" : status === "in-progress" ? "学习中" : status === "not-started" ? "未开始" : status;
  return <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{label}</span>;
}
