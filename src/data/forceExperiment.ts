export type ForceLoadSize = "light" | "medium" | "heavy";
export type ForceLoadPosition = "left" | "center" | "right";
export type ForceBridgeType = "beam" | "arch" | "openSpandrel";

export type ForceLoadOption = {
  id: ForceLoadSize;
  label: string;
  valueLabel: string;
  arrowWidth: number;
  forceValue: number;
  description: string;
};

export type ForcePositionOption = {
  id: ForceLoadPosition;
  label: string;
  x: number;
  description: string;
};

export type ForceBridgeTypeOption = {
  id: ForceBridgeType;
  label: string;
  shortLabel: string;
  description: string;
  pathExplanation: string;
  stabilityExplanation: string;
};

export const loadSizeOptions: ForceLoadOption[] = [
  {
    id: "light",
    label: "轻",
    valueLabel: "轻荷载",
    arrowWidth: 4,
    forceValue: 35,
    description: "模拟较小通行压力，箭头较细，适合观察基本传力方向。",
  },
  {
    id: "medium",
    label: "中",
    valueLabel: "中荷载",
    arrowWidth: 7,
    forceValue: 60,
    description: "模拟常规课堂观察荷载，受力路径和桥基反力更清晰。",
  },
  {
    id: "heavy",
    label: "重",
    valueLabel: "重荷载",
    arrowWidth: 10,
    forceValue: 90,
    description: "模拟较大压力，箭头更粗，提醒学生关注桥基承接能力。",
  },
];

export const loadPositionOptions: ForcePositionOption[] = [
  {
    id: "left",
    label: "桥左侧",
    x: 285,
    description: "荷载偏左时，左侧拱脚和桥基更早承接压力。",
  },
  {
    id: "center",
    label: "桥中间",
    x: 450,
    description: "荷载位于中央时，压力更均衡地沿拱圈传向两端桥基。",
  },
  {
    id: "right",
    label: "桥右侧",
    x: 615,
    description: "荷载偏右时，右侧拱脚和桥基的受力提示更明显。",
  },
];

export const bridgeTypeOptions: ForceBridgeTypeOption[] = [
  {
    id: "beam",
    label: "普通梁桥",
    shortLabel: "梁桥",
    description: "用水平梁体跨越空间，教学重点是梁体弯曲和跨中变形趋势。",
    pathExplanation: "荷载主要使梁体产生弯曲，压力和拉力分布较集中，跨中位置尤其需要关注。",
    stabilityExplanation: "梁桥结构直观，但跨越较大距离时更容易受到弯曲影响，需要依靠梁体强度和支点承接。",
  },
  {
    id: "arch",
    label: "拱桥",
    shortLabel: "拱桥",
    description: "用弧形拱圈将压力沿曲线传向两端，适合解释拱脚和桥基作用。",
    pathExplanation: "荷载从桥面进入拱圈，沿弧线分散并传向两侧桥基。",
    stabilityExplanation: "拱桥能把竖向压力转化为沿拱轴方向的压力传递，因此比同跨度简化梁桥更利于分散压力。",
  },
  {
    id: "openSpandrel",
    label: "敞肩拱桥",
    shortLabel: "敞肩拱",
    description: "在主拱两肩设置小拱，是理解赵州桥结构智慧的核心桥型。",
    pathExplanation: "主拱承担主要压力路径，小拱辅助减轻桥身自重并增加洪水通道。",
    stabilityExplanation: "敞肩拱在保持主拱传力优势的同时，进一步减轻自重、利于泄洪，体现赵州桥的工程创新。",
  },
];

export function getLoadSizeOption(id: ForceLoadSize) {
  return loadSizeOptions.find((item) => item.id === id) ?? loadSizeOptions[1];
}

export function getLoadPositionOption(id: ForceLoadPosition) {
  return loadPositionOptions.find((item) => item.id === id) ?? loadPositionOptions[1];
}

export function getBridgeTypeOption(id: ForceBridgeType) {
  return bridgeTypeOptions.find((item) => item.id === id) ?? bridgeTypeOptions[1];
}
