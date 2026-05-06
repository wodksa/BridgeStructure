import { AlertTriangle, Droplets, Leaf, Minus, ShieldAlert, Waves } from "lucide-react";
import type { RepairDamage, RepairDamageId } from "../../data/repairLab";
import { repairDamages } from "../../data/repairLab";

type RepairDamageSceneProps = {
  selectedDamageId: RepairDamageId;
  completed: boolean;
  onSelectDamage: (id: RepairDamageId) => void;
};

const damageIcons: Record<RepairDamage["icon"], typeof AlertTriangle> = {
  crack: AlertTriangle,
  deck: Minus,
  railing: ShieldAlert,
  water: Waves,
  leaf: Leaf,
};

const riskTone: Record<RepairDamage["riskLevel"], string> = {
  低: "border-jade-300/44 bg-jade-300/18 text-jade-100",
  中: "border-bronze-300/50 bg-bronze-300/18 text-bronze-100",
  高: "border-red-300/55 bg-red-400/18 text-red-100",
};

export default function RepairDamageScene({ selectedDamageId, completed, onSelectDamage }: RepairDamageSceneProps) {
  return (
    <div className="digital-stage rounded-[1.75rem] p-4">
      <div className="relative z-10 min-h-[620px] overflow-hidden rounded-[1.35rem] border border-rice-100/12 bg-ink-950/76 p-6 text-rice-100">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.18em] text-bronze-300">古桥病害场景</p>
            <h2 className="mt-2 text-2xl font-semibold">点击病害点，进入保护探究流程</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              场景为教学简化示意，用于训练“观察病害、判断风险、选择原则、生成建议”的学习路径。
            </p>
          </div>
          <div className="rounded-2xl border border-rice-100/12 bg-rice-100/8 px-4 py-3 text-sm text-slate-300">
            {completed ? "已生成保护建议卡" : "当前任务：选择一个病害位置"}
          </div>
        </div>

        <div className="relative mx-auto mt-12 h-[390px] max-w-5xl">
          <div className="absolute left-1/2 top-16 h-40 w-[80%] -translate-x-1/2 rounded-t-full border-[20px] border-bronze-300/56 border-b-0 shadow-bronze" />
          <div className="absolute left-1/2 top-10 h-5 w-[88%] -translate-x-1/2 rounded-full bg-rice-100/24" />
          <div className="absolute left-[13%] top-[61%] h-28 w-24 rounded-t-2xl border border-rice-100/14 bg-rice-100/10" />
          <div className="absolute right-[13%] top-[61%] h-28 w-24 rounded-t-2xl border border-rice-100/14 bg-rice-100/10" />
          <div className="absolute bottom-2 left-1/2 h-16 w-[92%] -translate-x-1/2 rounded-[50%] border border-jade-300/16 bg-jade-300/8">
            <Droplets className="absolute left-[18%] top-4 text-jade-200/70" size={18} aria-hidden="true" />
            <Droplets className="absolute right-[24%] top-7 text-jade-200/55" size={16} aria-hidden="true" />
          </div>

          {repairDamages.map((damage) => {
            const Icon = damageIcons[damage.icon];
            const active = damage.id === selectedDamageId;
            return (
              <button
                key={damage.id}
                type="button"
                onClick={() => onSelectDamage(damage.id)}
                className={[
                  "absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold shadow-bronze transition hover:-translate-y-[55%]",
                  damage.positionClass,
                  active ? "border-bronze-300 bg-bronze-300 text-ink-950" : riskTone[damage.riskLevel],
                ].join(" ")}
              >
                <Icon size={14} aria-hidden="true" />
                {damage.name}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-5">
          {repairDamages.map((damage) => (
            <button
              key={damage.id}
              type="button"
              onClick={() => onSelectDamage(damage.id)}
              className={[
                "rounded-2xl border p-3 text-left transition",
                damage.id === selectedDamageId
                  ? "border-bronze-300/50 bg-bronze-300/14"
                  : "border-rice-100/12 bg-rice-100/8 hover:border-jade-300/32",
              ].join(" ")}
            >
              <span className="block text-sm font-semibold text-rice-100">{damage.name}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-400">{damage.locationLabel}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
