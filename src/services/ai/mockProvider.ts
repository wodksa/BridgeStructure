import { matchKnowledgeByKeyword } from "../../data/aiKnowledge.js";
import {
  defaultQuizTemplate,
  fallbackTutorTopic,
  learningSuggestionTemplates,
  repairAdviceRules,
  topicQuizTemplates,
  tutorTopics,
} from "../../data/aiTutorMock.js";
import type {
  AiLearningReportText,
  AiTeachingAdvice,
  GeneratedQuiz,
  LearningProgressInput,
  LearningState,
  LearningSuggestion,
  RepairAdvice,
  TutorAnswer,
  TutorContext,
  TutorLevel,
  TutorTopic,
} from "../../types/index.js";
import { buildSafetyRefusal, shouldBlockForSafety } from "./safety.js";
import type { AiChatRequest, AiChatResponse } from "./types.js";

export const aiSafetyNote = "AI回答用于学习辅助，关键结论以课程内容和教师审核为准。";

function normalizeInput(value: string) {
  return value.trim().toLowerCase();
}

function getRequestContent(request: AiChatRequest) {
  return [request.topic, request.resourceType, ...request.messages.map((message) => message.content)].filter(Boolean).join(" ");
}

export function findMockTopic(input: string): TutorTopic {
  const normalized = normalizeInput(input);

  const matchedTopic = tutorTopics.find((topic) => {
    if (normalized.includes(topic.id.toLowerCase()) || normalized.includes(topic.title.toLowerCase())) {
      return true;
    }

    return topic.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()));
  });

  if (matchedTopic) {
    return matchedTopic;
  }

  const knowledgeTopic = matchKnowledgeByKeyword(input);
  if (!knowledgeTopic) {
    return fallbackTutorTopic;
  }

  return (
    tutorTopics.find((topic) =>
      topic.knowledgeTags.some((tag) => knowledgeTopic.title.includes(tag) || tag.includes(knowledgeTopic.title)),
    ) ?? fallbackTutorTopic
  );
}

export function buildSuggestedActions(topic: TutorTopic, context?: TutorContext) {
  const actions = new Set<string>();

  if (topic.recommendedAction) {
    actions.add(topic.recommendedAction);
  }

  if (context?.source === "course") {
    actions.add("结合当前课程章节，把AI回答整理成一条课堂笔记。");
  }

  if (context?.source === "structure") {
    actions.add("回到3D模型，点击对应部件观察高亮与结构说明。");
  }

  if (context?.source === "force") {
    actions.add("调整荷载大小和位置，再观察受力箭头变化。");
  }

  if (context?.source === "repair") {
    actions.add("选择一个病害点，比较不同修复原则下的建议差异。");
  }

  actions.add("用自己的话复述一次核心结论，再尝试回答思考问题。");

  return Array.from(actions);
}

export function createMockTutorAnswer(input: string, level: TutorLevel = "middle", context?: TutorContext): TutorAnswer {
  const topic = findMockTopic(input);

  return {
    topicId: topic.id,
    topicTitle: topic.title,
    answer: topic.answerByLevel[level],
    analogy: topic.analogyByLevel[level],
    thinkingQuestion: topic.thinkingQuestion,
    knowledgeTags: topic.knowledgeTags,
    recommendedAction: topic.recommendedAction,
    recommendedRoute: topic.recommendedRoute,
    suggestedActions: buildSuggestedActions(topic, context),
    safetyNote: aiSafetyNote,
  };
}

export function formatTutorAnswer(response: TutorAnswer) {
  const actionText = response.suggestedActions.map((action, index) => `${index + 1}. ${action}`).join("\n");

  return [
    `【${response.topicTitle}】`,
    response.answer,
    "",
    `类比：${response.analogy}`,
    `思考问题：${response.thinkingQuestion}`,
    "",
    `知识点标签：${response.knowledgeTags.join("、")}`,
    `建议行动：\n${actionText}`,
    response.safetyNote,
  ].join("\n");
}

export function mockGenerateQuiz(topic: string): GeneratedQuiz {
  const matchedTopic = findMockTopic(topic);
  return topicQuizTemplates[matchedTopic.id] ?? defaultQuizTemplate;
}

export function mockGenerateLearningSuggestion(progress: number | LearningProgressInput = 0): LearningSuggestion {
  if (typeof progress !== "number" && progress.weakKnowledgePoints?.length) {
    const weakPoints = progress.weakKnowledgePoints.join("、");

    if (weakPoints.includes("受力") || weakPoints.includes("桥基")) {
      return {
        summary: "你的错题主要集中在拱桥受力路径，需要重新把“桥面荷载—主拱—拱脚—桥基”串成一条解释链。",
        actions: ["重新完成“受力可视化实验”，调整荷载位置观察箭头变化。", "回看第三课“力往哪里走”。", "向AI助教提问：拱桥的力是怎么传递的？"],
        knowledgeTags: ["拱桥受力路径", "桥基与受力", "受力实验"],
      };
    }

    if (weakPoints.includes("敞肩") || weakPoints.includes("赵州桥结构")) {
      return {
        summary: "你的结构理解还可以更扎实，建议回到赵州桥3D结构拆解，把主拱、小拱和桥基的分工重新观察一遍。",
        actions: ["回看第二课“桥如何稳”。", "进入“赵州桥3D结构拆解”，依次点击主拱和小拱。", "向AI助教提问：什么是敞肩拱？"],
        knowledgeTags: ["赵州桥结构", "敞肩拱原理", "小拱作用"],
      };
    }

    if (weakPoints.includes("保护") || weakPoints.includes("修复")) {
      return {
        summary: "你的古桥保护意识需要加强，重点区分“保护”与“翻新”，并理解最小干预、可逆性和结构安全。",
        actions: ["重新完成“AI虚拟修复探究任务”。", "回看第四课“桥如何修”。", "向AI助教提问：如果古桥出现裂缝应该怎么办？"],
        knowledgeTags: ["古桥保护原则", "古桥修复", "最小干预"],
      };
    }
  }

  const normalizedProgress =
    typeof progress === "number"
      ? progress
      : Math.round(progress.progressPercent ?? 0);

  if (normalizedProgress >= 70) {
    return learningSuggestionTemplates[2];
  }

  if (normalizedProgress >= 35) {
    return learningSuggestionTemplates[1];
  }

  return learningSuggestionTemplates[0];
}

export function mockGenerateRepairAdvice(damageType: string): RepairAdvice {
  return (
    repairAdviceRules[damageType] ?? {
      damageType,
      advice: "先完成病害现状记录和影响判断，再选择低干预、可逆性较强的保护方式。",
      steps: ["记录现状", "分析成因", "判断结构安全影响", "选择最小干预措施", "建立定期监测记录"],
      protectionPrinciples: ["最小干预", "可逆性", "保留历史信息", "结构安全", "定期监测"],
      caution: "课堂建议不能替代真实工程勘察和文物保护审批。",
    }
  );
}

export function mockGenerateLearningReport(state: LearningState): AiLearningReportText {
  const weakPoints = state.quiz.weakKnowledgePoints;
  const weakText = weakPoints.length ? Array.from(new Set(weakPoints)).join("、") : "暂无明显薄弱点";
  const completedExperiments = [state.structureLab, state.forceLab, state.repairLab].filter((item) => item.completed).length;
  const scoreText = state.quiz.score === null ? "尚未完成测评" : `${state.quiz.score}/${state.quiz.total}`;

  return {
    strengths:
      completedExperiments >= 2
        ? "你已经能够通过交互实验观察古桥结构，把课程知识和可视化任务联系起来。"
        : "你已经进入古桥结构学习路径，具备从课程内容继续走向实验探究的基础。",
    weaknesses:
      weakPoints.length > 0
        ? `当前需要重点补强的知识点包括：${weakText}。建议不要只背答案，而要回到对应课程和实验重新观察。`
        : "目前测评表现较稳定，后续可以加强对受力路径和保护原则的语言表达。",
    nextSteps:
      weakText.includes("受力") || weakText.includes("桥基")
        ? ["重新完成受力可视化实验。", "用一句话解释荷载如何传向桥基。", "向AI助教追问“拱桥的力是怎么传递的”。"]
        : weakText.includes("保护") || weakText.includes("修复")
          ? ["重新完成虚拟修复探究。", "整理最小干预、可逆性、结构安全三条原则。", "把错题解析写成一条保护建议。"]
          : ["回看赵州桥3D结构拆解。", "完成一次受力实验参数对比。", "进入我的学习记录后记录下一步复习计划。"],
    encouragement: `本次学习记录显示：测评分数为${scoreText}，AI助教提问 ${state.aiTutor.questionCount} 次。继续把问题带回实验页面，会比单纯记忆更有效。`,
    summary:
      "本阶段学习已经覆盖课程导入、结构拆解、受力实验、AI助教、修复探究和测评反馈。后续重点是把“看见结构”转化为“能解释结构为什么稳定”。",
    recommendedCourses:
      weakText.includes("受力") || weakText.includes("桥基")
        ? ["第三课：力往哪里走", "受力可视化实验"]
        : weakText.includes("保护") || weakText.includes("修复")
          ? ["第四课：桥如何修", "AI虚拟修复探究"]
          : ["第二课：桥如何稳", "赵州桥3D结构拆解"],
  };
}

export function mockGenerateTeachingAdvice(): AiTeachingAdvice {
  return {
    reteachPoints: ["拱桥受力路径", "桥基与拱脚支承", "敞肩拱减重与泄洪", "古桥保护不是简单翻新"],
    focusStudents: ["学习者C：结构部件与受力对应关系较弱", "学习者E：古桥类型和保护原则需要补充练习"],
    classroomActivities: ["用受力实验进行梁桥与拱桥对比", "让学生分组解释小拱的双重作用", "围绕桥基冲刷设置保护决策讨论"],
    afterClassTasks: ["完成一次受力实验参数记录", "向AI助教提问一个关于敞肩拱的问题", "整理一张古桥保护建议卡"],
    reviewPath: ["第二课：赵州桥结构拆解", "第三课：拱桥受力实验", "第四课：古桥修复探究", "第五课：测评与学习记录"],
    reflection:
      "学习者能够识别结构部件后，还需要继续练习压力路径和文物保护原则的语言表达。建议把实验观察和解释表达结合起来。",
  };
}

export function createMockChatResponse(request: AiChatRequest, fallbackError?: string): AiChatResponse {
  if (shouldBlockForSafety(request)) {
    return {
      content: buildSafetyRefusal(),
      provider: "mock",
      model: "local-rule-knowledge-base",
      fallbackUsed: Boolean(fallbackError),
      error: fallbackError,
    };
  }

  const input = getRequestContent(request);
  let content = "";

  if (request.scene === "quiz") {
    content = JSON.stringify(mockGenerateQuiz(input), null, 2);
  } else if (request.scene === "repair") {
    const advice = mockGenerateRepairAdvice(request.topic ?? input);
    content = [
      `修复建议：${advice.damageType}`,
      advice.advice,
      `步骤：${advice.steps.join("；")}`,
      `保护原则：${advice.protectionPrinciples.join("、")}`,
      advice.caution,
    ].join("\n");
  } else if (request.scene === "learning-report") {
    content = "已根据学习记录生成本地示例建议。建议继续回到结构拆解、受力实验和错题知识点复习。";
  } else if (request.scene === "teacher-suggestion") {
    const advice = mockGenerateTeachingAdvice();
    content = [
      `重点复习：${advice.reteachPoints.join("、")}`,
      `教学调整建议：${advice.reviewPath.join(" → ")}`,
      `课堂活动建议：${advice.classroomActivities.join("；")}`,
      `课后任务建议：${advice.afterClassTasks.join("；")}`,
    ].join("\n");
  } else if (request.scene === "teaching-resource") {
    content = "建议以“观察结构部件—解释受力路径—完成保护判断”组织课堂活动，并保留教师审核环节。";
  } else {
    content = formatTutorAnswer(createMockTutorAnswer(input, request.level === "primary" ? "primary" : "middle"));
  }

  return {
    content,
    provider: "mock",
    model: "local-rule-knowledge-base",
    fallbackUsed: Boolean(fallbackError),
    error: fallbackError,
  };
}
