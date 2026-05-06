import {
  getBridgeTypeOption,
  getLoadPositionOption,
  getLoadSizeOption,
  type ForceBridgeType,
  type ForceLoadPosition,
  type ForceLoadSize,
} from "../../data/forceExperiment";

type ForceBridgeSceneProps = {
  loadSize: ForceLoadSize;
  loadPosition: ForceLoadPosition;
  bridgeType: ForceBridgeType;
  running: boolean;
  simulationKey: number;
};

function bridgeLabel(bridgeType: ForceBridgeType) {
  if (bridgeType === "beam") {
    return "梁体弯曲区域";
  }

  if (bridgeType === "openSpandrel") {
    return "敞肩拱受力路径";
  }

  return "拱桥受力路径";
}

export default function ForceBridgeScene({
  loadSize,
  loadPosition,
  bridgeType,
  running,
  simulationKey,
}: ForceBridgeSceneProps) {
  const load = getLoadSizeOption(loadSize);
  const position = getLoadPositionOption(loadPosition);
  const bridge = getBridgeTypeOption(bridgeType);
  const arrowWidth = load.arrowWidth;
  const flowActiveClass = running ? "force-path-active" : "";
  const opacity = running ? 1 : 0.36;
  const loadY = running ? 0 : -42;

  const leftForcePath = `M ${position.x} 170 C ${position.x - 46} 220, 250 282, 176 346`;
  const rightForcePath = `M ${position.x} 170 C ${position.x + 46} 220, 650 282, 724 346`;

  return (
    <div className="digital-stage rounded-[1.75rem] p-4">
      <div className="relative z-10 overflow-hidden rounded-[1.35rem] border border-rice-100/12 bg-ink-950/78 p-4 text-rice-100 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-bronze-300">压力路径教学模拟</p>
            <h2 className="mt-1 text-2xl font-semibold">{bridge.shortLabel} · {load.valueLabel} · {position.label}</h2>
          </div>
          <span className="rounded-full border border-jade-300/28 bg-jade-300/12 px-3 py-1.5 text-sm text-jade-300">
            {running ? "模拟进行中" : "等待开始"}
          </span>
        </div>

        <svg
          key={simulationKey}
          viewBox="0 0 900 460"
          className="mt-4 h-auto w-full overflow-visible"
          role="img"
          aria-label="拱桥受力路径可视化实验图"
        >
          <defs>
            <marker id="arrow-bronze" markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="#e9d08e" />
            </marker>
            <marker id="arrow-jade" markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="#67d8d0" />
            </marker>
            <linearGradient id="deck-gradient" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="#9a7136" />
              <stop offset="52%" stopColor="#d8b86d" />
              <stop offset="100%" stopColor="#9a7136" />
            </linearGradient>
            <filter id="force-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect x="70" y="382" width="760" height="32" rx="16" fill="#174943" opacity="0.52" />
          <path d="M78 398 C210 376, 300 420, 440 395 S670 376, 822 400" fill="none" stroke="#67d8d0" strokeWidth="2" opacity="0.32" />

          <rect x="126" y="337" width="105" height="54" rx="8" fill="#39534e" />
          <rect x="669" y="337" width="105" height="54" rx="8" fill="#39534e" />
          <rect x="110" y="386" width="680" height="18" rx="9" fill="#263f3a" />
          <text x="178" y="426" fill="#cbd5e1" textAnchor="middle" fontSize="17">左桥基</text>
          <text x="722" y="426" fill="#cbd5e1" textAnchor="middle" fontSize="17">右桥基</text>

          {bridgeType === "beam" ? (
            <>
              <rect x="155" y="184" width="590" height="34" rx="8" fill="url(#deck-gradient)" />
              <path
                d="M170 236 C300 270, 600 270, 730 236"
                fill="none"
                stroke="#d97706"
                strokeWidth={running ? 9 : 5}
                opacity={opacity}
                filter="url(#force-glow)"
                className={flowActiveClass}
              />
              <path d="M176 218 L176 337" stroke="#efe6d6" strokeWidth="12" opacity="0.5" />
              <path d="M724 218 L724 337" stroke="#efe6d6" strokeWidth="12" opacity="0.5" />
              <text x="450" y="270" fill="#e9d08e" textAnchor="middle" fontSize="18">{bridgeLabel(bridgeType)}</text>
            </>
          ) : (
            <>
              <path
                d="M170 344 C268 134, 632 134, 730 344"
                fill="none"
                stroke="#d8b86d"
                strokeWidth="28"
                strokeLinecap="round"
                opacity="0.94"
              />
              <path
                d="M170 344 C268 134, 632 134, 730 344"
                fill="none"
                stroke="#f8f5ed"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.34"
              />
              {bridgeType === "openSpandrel" ? (
                <>
                  <path d="M250 246 C284 182, 344 182, 378 246" fill="none" stroke="#67d8d0" strokeWidth="15" strokeLinecap="round" />
                  <path d="M522 246 C556 182, 616 182, 650 246" fill="none" stroke="#67d8d0" strokeWidth="15" strokeLinecap="round" />
                  <text x="314" y="176" fill="#67d8d0" textAnchor="middle" fontSize="16">减重</text>
                  <text x="586" y="176" fill="#67d8d0" textAnchor="middle" fontSize="16">泄洪</text>
                </>
              ) : null}
              <path
                d={leftForcePath}
                fill="none"
                stroke="#67d8d0"
                strokeWidth={arrowWidth}
                strokeLinecap="round"
                markerEnd="url(#arrow-jade)"
                opacity={opacity}
                filter="url(#force-glow)"
                className={flowActiveClass}
              />
              <path
                d={rightForcePath}
                fill="none"
                stroke="#67d8d0"
                strokeWidth={arrowWidth}
                strokeLinecap="round"
                markerEnd="url(#arrow-jade)"
                opacity={opacity}
                filter="url(#force-glow)"
                className={flowActiveClass}
              />
              {running ? (
                <>
                  <circle r="6" fill="#e9d08e">
                    <animateMotion dur="1.8s" repeatCount="indefinite" path={leftForcePath} />
                  </circle>
                  <circle r="6" fill="#e9d08e">
                    <animateMotion dur="1.8s" begin="0.25s" repeatCount="indefinite" path={rightForcePath} />
                  </circle>
                </>
              ) : null}
            </>
          )}

          <rect x="145" y="150" width="610" height="28" rx="9" fill="url(#deck-gradient)" />
          <line x1="155" y1="180" x2="745" y2="180" stroke="#f8f5ed" strokeWidth="2" opacity="0.42" />
          <text x="450" y="144" fill="#f8f5ed" textAnchor="middle" fontSize="17">桥面</text>

          <g className={running ? "force-load-moving" : ""} style={{ transform: `translateY(${loadY}px)` }}>
            <rect x={position.x - 32} y="94" width="64" height="42" rx="8" fill="#e9d08e" />
            <rect x={position.x - 24} y="84" width="48" height="16" rx="6" fill="#c8a45d" />
            <text x={position.x} y="122" textAnchor="middle" fontSize="15" fill="#111827" fontWeight="700">
              荷载
            </text>
          </g>

          <line
            x1={position.x}
            y1="136"
            x2={position.x}
            y2="173"
            stroke="#e9d08e"
            strokeWidth={arrowWidth}
            strokeLinecap="round"
            markerEnd="url(#arrow-bronze)"
            opacity={running ? 1 : 0.45}
            className={running ? "force-arrow-active" : ""}
          />
          <text x={position.x + 56} y="159" fill="#e9d08e" fontSize="15">
            {load.forceValue}kN
          </text>

          {bridgeType === "beam" ? (
            <text x="450" y="318" fill="#f8f5ed" textAnchor="middle" fontSize="17">
              梁桥主要观察跨中弯曲
            </text>
          ) : (
            <text x="450" y="318" fill="#f8f5ed" textAnchor="middle" fontSize="17">
              压力沿拱圈传向两侧桥基
            </text>
          )}
        </svg>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {[
            "桥面承受竖向荷载，是受力进入结构系统的起点。",
            bridge.pathExplanation,
            bridgeType === "openSpandrel" ? "小拱辅助减轻自重并增加泄洪空间。" : "桥基承接拱脚压力，决定整体稳定基础。",
          ].map((item) => (
            <div key={item} className="rounded-2xl border border-rice-100/12 bg-rice-100/8 p-4 text-sm leading-7 text-slate-300">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
