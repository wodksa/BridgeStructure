import { CheckCircle2, Circle } from "lucide-react";

export type StructureTask = {
  id: string;
  title: string;
  description: string;
};

type LearningTaskPanelProps = {
  tasks: StructureTask[];
  completedTaskIds: string[];
  onToggleTask: (id: string) => void;
};

export default function LearningTaskPanel({
  tasks,
  completedTaskIds,
  onToggleTask,
}: LearningTaskPanelProps) {
  return (
    <section className="rounded-2xl border border-bronze-500/18 bg-rice-50/92 p-6 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold tracking-[0.18em] text-jade-500">课堂任务</p>
          <h2 className="mt-2 text-2xl font-semibold text-ink-950">结构观察学习任务</h2>
        </div>
        <p className="rounded-full border border-bronze-500/18 bg-bronze-500/10 px-3 py-1.5 text-sm text-slate-600">
          已完成 {completedTaskIds.length}/{tasks.length}
        </p>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {tasks.map((task, index) => {
          const completed = completedTaskIds.includes(task.id);
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => onToggleTask(task.id)}
              className={[
                "rounded-2xl border p-4 text-left transition hover:-translate-y-0.5",
                completed
                  ? "border-jade-500/32 bg-jade-500/12 shadow-[0_14px_34px_rgba(47,111,115,0.12)]"
                  : "border-bronze-500/16 bg-rice-100/70 hover:border-bronze-500/30",
              ].join(" ")}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-semibold text-ink-950">任务 {index + 1}</span>
                {completed ? (
                  <CheckCircle2 className="text-jade-500" size={19} aria-hidden="true" />
                ) : (
                  <Circle className="text-ink-400" size={19} aria-hidden="true" />
                )}
              </div>
              <h3 className="mt-3 font-semibold text-ink-950">{task.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-700">{task.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
