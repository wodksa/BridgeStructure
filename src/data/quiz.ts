import type { QuizQuestion } from "../types";

type QuizQuestionBase = Omit<QuizQuestion, "difficulty" | "reviewLessonTitle" | "reviewRoute">;

const reviewMetaByKnowledgePoint: Record<
  string,
  Pick<QuizQuestion, "difficulty" | "reviewLessonTitle" | "reviewRoute">
> = {
  中国古桥类型: {
    difficulty: "基础",
    reviewLessonTitle: "第一课：桥从何来",
    reviewRoute: "/lessons/intro",
  },
  赵州桥敞肩拱: {
    difficulty: "进阶",
    reviewLessonTitle: "第二课：桥如何稳",
    reviewRoute: "/lessons/structure",
  },
  敞肩拱原理: {
    difficulty: "进阶",
    reviewLessonTitle: "第二课：桥如何稳",
    reviewRoute: "/lessons/structure",
  },
  赵州桥结构: {
    difficulty: "基础",
    reviewLessonTitle: "第二课：桥如何稳",
    reviewRoute: "/lessons/structure",
  },
  拱桥受力路径: {
    difficulty: "挑战",
    reviewLessonTitle: "第三课：力往哪里走",
    reviewRoute: "/lessons/force",
  },
  受力实验边界: {
    difficulty: "进阶",
    reviewLessonTitle: "第三课：力往哪里走",
    reviewRoute: "/lab/force",
  },
  桥基与受力: {
    difficulty: "挑战",
    reviewLessonTitle: "第三课：力往哪里走",
    reviewRoute: "/lab/force",
  },
  古桥保护原则: {
    difficulty: "进阶",
    reviewLessonTitle: "第四课：桥如何修",
    reviewRoute: "/repair-lab",
  },
  古桥修复: {
    difficulty: "进阶",
    reviewLessonTitle: "第四课：桥如何修",
    reviewRoute: "/repair-lab",
  },
  传统建筑工程智慧: {
    difficulty: "基础",
    reviewLessonTitle: "第一课：桥从何来",
    reviewRoute: "/lessons/intro",
  },
  学习建议: {
    difficulty: "基础",
    reviewLessonTitle: "课程总览",
    reviewRoute: "/course",
  },
};

function addQuizMeta(question: QuizQuestionBase): QuizQuestion {
  return {
    ...question,
    ...(reviewMetaByKnowledgePoint[question.knowledgePoint] ?? {
      difficulty: "基础",
      reviewLessonTitle: "课程总览",
      reviewRoute: "/course",
    }),
  };
}

const quizQuestionBase: QuizQuestionBase[] = [
  {
    id: "q-001",
    type: "single",
    stem: "赵州桥最适合作为本课程核心案例的原因是？",
    options: ["以木构廊桥装饰见长", "敞肩石拱结构具有鲜明教学价值", "主要用于现代铁路通行", "只体现园林观赏功能"],
    answer: "敞肩石拱结构具有鲜明教学价值",
    analysis: "赵州桥的主拱、小拱、桥基等结构关系清晰，适合讲解古桥结构与受力。",
    knowledgePoint: "赵州桥敞肩拱",
    score: 6,
  },
  {
    id: "q-002",
    type: "single",
    stem: "梁桥与拱桥在受力表达上的主要差异是？",
    options: ["梁桥完全不承受荷载", "拱桥通常把压力沿弧线传向两端", "梁桥只能用于海上", "拱桥不需要桥基"],
    answer: "拱桥通常把压力沿弧线传向两端",
    analysis: "拱桥通过拱形结构传递压力，桥基和拱脚稳定性非常关键。",
    knowledgePoint: "拱桥受力路径",
    score: 6,
  },
  {
    id: "q-003",
    type: "single",
    stem: "敞肩拱中小拱的教学解释不包括哪一项？",
    options: ["减轻桥身重量", "辅助泄洪", "体现结构效率", "让桥梁完全不受力"],
    answer: "让桥梁完全不受力",
    analysis: "小拱可以减重和泄洪，但不会让桥梁摆脱受力问题。",
    knowledgePoint: "敞肩拱原理",
    score: 6,
  },
  {
    id: "q-004",
    type: "single",
    stem: "古桥保护中“最小干预”强调的是？",
    options: ["尽量保留历史信息并减少不必要改动", "把旧构件全部换成新材料", "只追求外观崭新", "不记录病害直接施工"],
    answer: "尽量保留历史信息并减少不必要改动",
    analysis: "文物保护应避免简单翻新，优先记录、评估并采取低干预措施。",
    knowledgePoint: "古桥保护原则",
    score: 6,
  },
  {
    id: "q-005",
    type: "single",
    stem: "洛阳桥更适合用来补充讲解哪类问题？",
    options: ["潮汐环境下的桥基稳定", "悬索桥塔架设计", "现代钢桁架焊接", "室内装饰照明"],
    answer: "潮汐环境下的桥基稳定",
    analysis: "洛阳桥位于水文环境复杂区域，适合讲解桥基与水流环境关系。",
    knowledgePoint: "中国古桥类型",
    score: 6,
  },
  {
    id: "q-006",
    type: "judge",
    stem: "本课程中的受力可视化实验是教学简化模型，不替代真实工程仿真。",
    answer: true,
    analysis: "受力实验用于帮助理解力的传递方向，不能等同于工程级仿真结论。",
    knowledgePoint: "受力实验边界",
    score: 5,
  },
  {
    id: "q-007",
    type: "judge",
    stem: "古桥保护可以只看外观是否更新，不必考虑结构安全与历史材料。",
    answer: false,
    analysis: "古桥保护必须兼顾结构安全、历史真实性和文化价值。",
    knowledgePoint: "古桥保护原则",
    score: 5,
  },
  {
    id: "q-008",
    type: "judge",
    stem: "桥基在拱桥中承接来自拱脚的压力，是稳定性教学的重要部位。",
    answer: true,
    analysis: "拱桥压力会向两端传递，桥基承接和分散压力，因此非常关键。",
    knowledgePoint: "桥基与受力",
    score: 5,
  },
  {
    id: "q-009",
    type: "judge",
    stem: "广济桥体现了桥梁形式可以根据通航和水文需求进行组合。",
    answer: true,
    analysis: "广济桥具有复合桥型特征，适合讲解因地制宜的工程策略。",
    knowledgePoint: "中国古桥类型",
    score: 5,
  },
  {
    id: "q-010",
    type: "multiple",
    stem: "下列哪些属于赵州桥结构学习中的重点部件？",
    options: ["桥面", "主拱", "小拱", "栏板"],
    answer: ["桥面", "主拱", "小拱", "栏板"],
    analysis: "赵州桥结构教学至少包含桥面、主拱、小拱、桥基、栏板等部件。",
    knowledgePoint: "赵州桥结构",
    score: 8,
  },
  {
    id: "q-011",
    type: "multiple",
    stem: "下列哪些属于古桥保护应考虑的原则？",
    options: ["最小干预", "修旧如旧", "结构安全", "可逆性保护"],
    answer: ["最小干预", "修旧如旧", "结构安全", "可逆性保护"],
    analysis: "四项原则都与文物保护和结构安全有关，是虚拟修复探究的核心。",
    knowledgePoint: "古桥修复",
    score: 8,
  },
  {
    id: "q-012",
    type: "multiple",
    stem: "拱桥受力路径教学中可以重点观察哪些对象？",
    options: ["桥面荷载", "主拱压力路径", "拱脚", "桥基"],
    answer: ["桥面荷载", "主拱压力路径", "拱脚", "桥基"],
    analysis: "这些对象共同组成从荷载到支承的可视化解释链条。",
    knowledgePoint: "拱桥受力路径",
    score: 8,
  },
  {
    id: "q-013",
    type: "multiple",
    stem: "下列哪些桥梁可作为中国古桥类型拓展案例？",
    options: ["卢沟桥", "广济桥", "洛阳桥", "安平桥"],
    answer: ["卢沟桥", "广济桥", "洛阳桥", "安平桥"],
    analysis: "这些桥梁分别适合补充联拱桥、复合桥、跨海石桥和长跨石梁桥等知识。",
    knowledgePoint: "中国古桥类型",
    score: 8,
  },
  {
    id: "q-014",
    type: "single",
    stem: "“传统建筑工程智慧”在本课程中主要体现为？",
    options: ["只记忆桥梁名称", "把结构、环境、材料和文化价值联系起来理解", "只关注网页动画", "只比较桥梁长度"],
    answer: "把结构、环境、材料和文化价值联系起来理解",
    analysis: "课程强调文化理解、科学探究和数字技术融合，而不是孤立记忆。",
    knowledgePoint: "传统建筑工程智慧",
    score: 6,
  },
  {
    id: "q-015",
    type: "single",
    stem: "如果学生不理解“小拱为什么能减重和泄洪”，最适合回到哪一课复习？",
    options: ["第二课：桥如何稳", "第五课：我学会了什么", "课程资源页", "我的学习记录"],
    answer: "第二课：桥如何稳",
    analysis: "小拱和敞肩拱属于赵州桥结构拆解的关键内容，应回到第二课复习。",
    knowledgePoint: "学习建议",
    score: 6,
  },
];

export const quizQuestions: QuizQuestion[] = quizQuestionBase.map(addQuizMeta);
