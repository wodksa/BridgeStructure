import type { AiKnowledgeTopic } from "../types/index.js";

export const aiKnowledge: AiKnowledgeTopic[] = [
  {
    id: "zhaozhou-structure",
    title: "赵州桥结构",
    keywords: ["赵州桥", "结构", "主拱", "小拱", "桥面", "桥基"],
    summary: "赵州桥以主拱为核心承重结构，小拱、桥面、桥基和栏板共同构成可教学的结构系统。",
    detail:
      "讲解赵州桥时，应把它看作一个结构协同系统：桥面承受通行荷载，主拱将竖向压力沿弧线传向两端，小拱减轻桥身重量并辅助泄洪，桥基承接拱脚压力，栏板兼具安全与文化表达。课堂中可先识别部件，再讨论各部件如何共同服务稳定性。",
    teachingTips: ["先看整体轮廓，再拆解部件。", "把每个部件都对应到一个教学问题。", "避免只停留在历史介绍。"],
    relatedLessonIds: ["structure", "force"],
  },
  {
    id: "open-spandrel-arch",
    title: "敞肩拱原理",
    keywords: ["敞肩拱", "小拱", "减重", "泄洪", "拱肩"],
    summary: "敞肩拱通过在大拱两侧设置小拱，兼顾减轻自重、减小水流压力与提升结构效率。",
    detail:
      "敞肩拱不是简单装饰，而是结构与水文环境共同作用的设计。小拱开在主拱两肩位置，可以减少桥体填实部分的重量，也为洪水通过提供空间。教学时可引导学生比较“实肩拱”和“敞肩拱”的差异，理解古代工匠如何在材料、荷载与水流之间做平衡。",
    teachingTips: ["用对比方式解释敞肩与实肩。", "把减重和泄洪分别讲清楚。", "提醒学生不要把小拱理解成单纯装饰。"],
    relatedLessonIds: ["structure", "force"],
  },
  {
    id: "arch-force",
    title: "拱桥受力",
    keywords: ["拱桥", "受力", "压力", "荷载", "拱脚", "桥基"],
    summary: "拱桥能够把桥面上的竖向荷载沿拱形路径传向两端桥基。",
    detail:
      "在教学简化模型中，可以把桥面荷载理解为先传给拱券，再沿弧形结构分散到两端。拱桥的优势在于把部分竖向压力转化为沿拱轴方向的压力传递，因此桥基和拱脚的稳定非常关键。课堂表达应强调这是帮助理解方向的简化可视化，不替代真实工程仿真。",
    teachingTips: ["用箭头展示压力路径。", "强调拱脚和桥基的重要性。", "说明教学模型与真实工程仿真的边界。"],
    relatedLessonIds: ["force"],
  },
  {
    id: "bridge-repair",
    title: "古桥修复",
    keywords: ["修复", "保护", "病害", "裂缝", "水蚀", "最小干预"],
    summary: "古桥修复应遵循最小干预、修旧如旧、结构安全和可逆性保护等原则。",
    detail:
      "古桥保护不能简单翻新。修复建议应先识别病害类型，再判断是否影响结构安全，并尽量保留历史材料和原有信息。对于裂缝、水蚀、小拱堵塞、栏板缺损等问题，应优先记录现状、分析成因、选择低干预方案，并通过可逆措施减少对文物本体的影响。",
    teachingTips: ["把修复任务设计成探究题。", "避免用“换新”替代保护。", "同时关注文化价值和结构安全。"],
    relatedLessonIds: ["repair"],
  },
  {
    id: "learning-advice",
    title: "学习建议",
    keywords: ["学习建议", "复习", "薄弱点", "报告", "测评"],
    summary: "学习建议应根据课程进度、测评表现和错题知识点引导学生回到对应学习环节。",
    detail:
      "如果学生对结构部件识别较弱，应返回第二课和3D拆解；如果对受力路径解释不清，应进入第三课受力实验；如果保护意识薄弱，应复习第四课修复探究。AI助教的职责是帮助学生定位问题、推荐路径，而不是替代教师作最终判断。",
    teachingTips: ["建议要能落到具体章节。", "把薄弱点和学习动作对应起来。", "提醒关键结论以课程内容和教师审核为准。"],
    relatedLessonIds: ["report"],
  },
];

export function matchKnowledgeByKeyword(question: string) {
  const normalized = question.trim();
  return aiKnowledge.find((topic) =>
    topic.keywords.some((keyword) => normalized.includes(keyword)),
  );
}
