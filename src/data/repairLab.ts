export type RepairRiskLevel = "低" | "中" | "高";

export type RepairDamageId = "stone-crack" | "deck-wear" | "railing-missing" | "foundation-scour" | "vegetation";

export type RepairDamage = {
  id: RepairDamageId;
  name: string;
  locationLabel: string;
  positionClass: string;
  icon: "crack" | "deck" | "railing" | "water" | "leaf";
  description: string;
  possibleCauses: string[];
  riskLevel: RepairRiskLevel;
  recommendedProtection: string;
  aiAnalysis: string;
  afterState: string;
  teachingFocus: string;
};

export type RepairPrinciple = {
  id: string;
  name: string;
  description: string;
};

export type RepairInquiryQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: string;
  feedback: string;
};

export const repairDamages: RepairDamage[] = [
  {
    id: "stone-crack",
    name: "石材裂缝",
    locationLabel: "主拱局部",
    positionClass: "left-[39%] top-[52%]",
    icon: "crack",
    description: "石材表面或砌缝附近出现裂纹，可能影响局部承压和后续风化。",
    possibleCauses: ["长期荷载与温湿变化", "石材自然风化", "局部受力集中或旧损发展"],
    riskLevel: "中",
    recommendedProtection: "先记录裂缝位置、宽度和发展趋势，再评估是否需要低干预加固。",
    aiAnalysis:
      "裂缝并不等于立即更换构件。教学中应先判断裂缝是否持续发展、是否靠近主拱或桥基等关键受力位置，再讨论最小干预与结构安全之间的平衡。",
    afterState: "裂缝被标注、监测并采取低干预封护，原有石材信息被保留。",
    teachingFocus: "从“看到裂缝”走向“判断风险与保护原则”。",
  },
  {
    id: "deck-wear",
    name: "桥面磨损",
    locationLabel: "桥面通行带",
    positionClass: "left-[50%] top-[29%]",
    icon: "deck",
    description: "桥面出现磨蚀、凹陷或局部排水不畅，影响通行安全与材料耐久。",
    possibleCauses: ["长期踩踏和车辆荷载", "雨水汇集与排水不畅", "表层石材风化"],
    riskLevel: "中",
    recommendedProtection: "保留合理历史使用痕迹，重点改善排水与防滑，不追求崭新外观。",
    aiAnalysis:
      "桥面磨损常带有历史使用信息，保护目标不是把桥面抛光成新表面，而是降低继续磨损和积水风险，同时保持可识别的历史痕迹。",
    afterState: "桥面风险区被提示，排水与通行保护得到优化，磨损痕迹保留为学习证据。",
    teachingFocus: "理解“历史痕迹”与“安全维护”可以同时存在。",
  },
  {
    id: "railing-missing",
    name: "栏板缺失",
    locationLabel: "右侧栏板",
    positionClass: "left-[76%] top-[24%]",
    icon: "railing",
    description: "栏板或望柱局部缺失，影响安全防护，也会造成文化信息断裂。",
    possibleCauses: ["构件老化脱落", "外力碰撞", "历史维修不完整"],
    riskLevel: "低",
    recommendedProtection: "先记录残存纹样和缺失范围，必要补配应可识别且不伪造历史。",
    aiAnalysis:
      "栏板缺失不只是外观问题。课堂中应同时讨论安全边界、构件真实性和补配依据，避免把没有证据的图案当成历史原貌。",
    afterState: "缺失区得到安全提示和可识别补配，原有纹样信息被记录。",
    teachingFocus: "区分“修旧如旧”与“凭想象复原”。",
  },
  {
    id: "foundation-scour",
    name: "桥基冲刷",
    locationLabel: "左侧桥基",
    positionClass: "left-[26%] top-[72%]",
    icon: "water",
    description: "水流长期冲刷桥基周边，使支承区域暴露或松动，可能影响拱脚稳定。",
    possibleCauses: ["洪水或急流冲刷", "河床变化", "排水与护脚措施不足"],
    riskLevel: "高",
    recommendedProtection: "优先进行桥基与水文监测，必要时采用导流、护脚等低干预措施。",
    aiAnalysis:
      "桥基是拱桥受力闭合的重要位置。桥基冲刷看似发生在水边，实际可能影响拱脚支承，因此在教学评价中应列为高风险重点。",
    afterState: "桥基周边冲刷区被重点监测，水流导向和护脚策略降低继续风险。",
    teachingFocus: "把受力实验中的“桥基重要性”迁移到保护决策。",
  },
  {
    id: "vegetation",
    name: "植被侵蚀",
    locationLabel: "拱肩与砌缝",
    positionClass: "left-[64%] top-[49%]",
    icon: "leaf",
    description: "植物根系进入砌缝或排水薄弱处，可能扩大缝隙并积累水分。",
    possibleCauses: ["长期潮湿积尘", "排水不畅", "缺少定期巡查"],
    riskLevel: "中",
    recommendedProtection: "清理前先确认根系范围，避免硬拔造成石材扰动，并建立定期巡查。",
    aiAnalysis:
      "植被不是简单的“绿色装饰”。根系可能进入砌缝并扩大病害，处理时要兼顾清理、排水改善和定期监测，避免粗暴清除造成二次损伤。",
    afterState: "植被被低干预清理，砌缝保持稳定，巡查计划用于防止复发。",
    teachingFocus: "理解看似轻微的表面问题也可能引发长期风险。",
  },
];

export const repairPrinciples: RepairPrinciple[] = [
  {
    id: "minimal",
    name: "最小干预",
    description: "能少动就少动，先记录、监测和评估，再选择必要处理。",
  },
  {
    id: "reversible",
    name: "可逆性",
    description: "尽量使用可调整、可撤回的保护措施，减少对文物本体的永久影响。",
  },
  {
    id: "history",
    name: "保留历史信息",
    description: "尊重旧材料、旧痕迹和真实年代信息，不把古桥做成全新仿制品。",
  },
  {
    id: "safety",
    name: "结构安全",
    description: "重点关注主拱、桥基、桥面等会影响稳定和通行安全的位置。",
  },
  {
    id: "monitoring",
    name: "定期监测",
    description: "建立复查和记录机制，观察病害是否发展或复发。",
  },
];

export const repairInquiryQuestions: RepairInquiryQuestion[] = [
  {
    id: "replace-new",
    question: "为什么古桥修复不能简单换新？",
    options: ["因为会丢失历史信息", "因为新材料一定更差", "因为古桥不需要安全"],
    answer: "因为会丢失历史信息",
    feedback: "正确。古桥保护要兼顾真实性和安全，简单换新会抹去材料、工艺和使用痕迹。",
  },
  {
    id: "history-trace",
    question: "为什么要保留历史痕迹？",
    options: ["历史痕迹是学习和研究证据", "为了让桥看起来破旧", "为了减少页面内容"],
    answer: "历史痕迹是学习和研究证据",
    feedback: "正确。磨损、修补和旧材料都是理解古桥历史与工艺的重要信息。",
  },
  {
    id: "foundation-risk",
    question: "桥基冲刷为什么危险？",
    options: ["可能影响拱脚支承和整体稳定", "只会影响水面颜色", "只影响栏板装饰"],
    answer: "可能影响拱脚支承和整体稳定",
    feedback: "正确。拱桥会把压力传向两端桥基，桥基受损会影响传力闭合。",
  },
  {
    id: "ai-boundary",
    question: "AI在古桥保护中能做什么，不能做什么？",
    options: ["辅助分析和学习，但不能替代现场勘察与专业审批", "直接决定真实修复方案", "替代所有教师讲解"],
    answer: "辅助分析和学习，但不能替代现场勘察与专业审批",
    feedback: "正确。本平台中的AI是教学辅助，用于引导探究和生成课堂讨论材料。",
  },
];

export const repairWorkflowSteps = [
  "选择病害位置",
  "判断病害类型",
  "查看AI分析",
  "选择修复原则",
  "生成保护建议",
  "完成探究任务",
];

export function getRepairDamageById(id: RepairDamageId) {
  return repairDamages.find((damage) => damage.id === id) ?? repairDamages[0];
}
