import type { LearningPathItem, Lesson } from "../types";

export const teachingObjectives = [
  "了解中国古代桥梁的主要类型与代表案例。",
  "理解赵州桥敞肩拱结构的组成与工程价值。",
  "通过可视化方式解释拱桥受力传递的基本方向。",
  "认识古桥保护与修复的基本原则，形成文化遗产保护意识。",
];

export const lessons: Lesson[] = [
  {
    id: "intro",
    title: "第一课：桥从何来",
    subtitle: "中国古桥的历史与类型",
    duration: "8分钟",
    objectives: ["了解中国古桥的基本类型", "认识桥梁与交通、水文、文化之间的关系"],
    keyPoints: ["梁桥", "拱桥", "浮桥", "索桥", "复合桥"],
    difficulty: ["区分桥梁形式与结构功能", "避免把古桥学习停留在景点介绍"],
    route: "/lessons/intro",
    status: "not-started",
    relatedBridgeId: "zhaozhou",
    sections: [
      {
        heading: "情境导入：为什么古人要造桥",
        content:
          "桥梁首先回应的是跨越河流、沟谷与交通阻隔的现实需求。古桥既是交通设施，也是工程经验、地方生活和审美表达的综合产物。本课从“过河”这一真实问题出发，帮助学习者理解桥梁不是单纯景观，而是服务生活与社会组织的工程成果。",
        mediaType: "text",
      },
      {
        heading: "类型认知：从结构看古桥",
        content:
          "中国古桥可以从结构和使用环境角度分为梁桥、拱桥、浮桥、索桥以及复合桥等。梁桥依靠梁体跨越空间，拱桥通过弧形结构传递压力，浮桥适应水面变化，索桥适合跨越深谷或急流。课程后续将重点进入石拱桥，尤其是赵州桥的敞肩拱结构。",
        mediaType: "text",
      },
      {
        heading: "案例铺垫：从多座古桥看工程智慧",
        content:
          "赵州桥、卢沟桥、广济桥、洛阳桥、安平桥分别体现了单孔敞肩拱、联拱石桥、复合桥、跨海石桥和长跨石梁桥等不同特征。通过对比案例，学生可以建立“桥型—环境—功能—文化价值”的学习框架。",
        mediaType: "image",
      },
    ],
  },
  {
    id: "structure",
    title: "第二课：桥如何稳",
    subtitle: "赵州桥结构拆解",
    duration: "12分钟",
    objectives: ["识别赵州桥主要结构部件", "理解敞肩拱设计的教学价值"],
    keyPoints: ["赵州桥", "敞肩拱", "主拱", "小拱", "桥基"],
    difficulty: ["把结构部件与承重功能对应起来", "理解小拱既减重又泄洪的双重意义"],
    route: "/lessons/structure",
    status: "not-started",
    relatedBridgeId: "zhaozhou",
    sections: [
      {
        heading: "整体观察：赵州桥为什么适合教学",
        content:
          "赵州桥的结构层次清晰，主拱、小拱、桥面、桥基和栏板都能转化为可讲解、可点击、可比较的教学对象。课堂先从整体轮廓进入，再拆分部件，让学习者知道每个结构并非孤立存在。",
        mediaType: "3d",
      },
      {
        heading: "主拱：核心承重结构",
        content:
          "主拱是赵州桥最关键的承重部分。桥面上的竖向荷载会通过拱券沿弧线向两端传递，因此主拱的形态直接关系到桥梁稳定性。后续3D结构拆解页将把主拱作为重点高亮部件。",
        mediaType: "3d",
      },
      {
        heading: "小拱：敞肩拱的关键表达",
        content:
          "小拱设置在主拱两侧拱肩位置，可以减轻桥体自重，也让洪水有更多通过空间。讲解小拱时，要提醒学生它不是装饰，而是结构效率和水文适应共同作用的结果。",
        mediaType: "3d",
      },
    ],
  },
  {
    id: "force",
    title: "第三课：力往哪里走",
    subtitle: "拱桥受力可视化实验",
    duration: "10分钟",
    objectives: ["观察荷载从桥面传至主拱的过程", "解释压力如何沿拱形路径传向桥基"],
    keyPoints: ["荷载", "受力路径", "拱脚", "桥基", "教学简化模型"],
    difficulty: ["把抽象力学过程转化为可视化语言", "区分教学模型与真实工程仿真"],
    route: "/lessons/force",
    status: "not-started",
    relatedBridgeId: "zhaozhou",
    sections: [
      {
        heading: "实验问题：力往哪里走",
        content:
          "当荷载作用在桥面上时，压力并不是停留在桥面，而是通过结构路径向下、向两端传递。本课用动态箭头和压力路径帮助学生观察这一过程。",
        mediaType: "experiment",
      },
      {
        heading: "可调参数：重量、位置与桥体状态",
        content:
          "受力实验将允许学习者选择轻、中、重荷载，改变荷载位置，并比较完整桥体、小拱堵塞、局部裂缝等状态下的可视化差异。实验结论强调方向理解，不替代真实工程仿真。",
        mediaType: "experiment",
      },
      {
        heading: "结论表达：从现象回到原理",
        content:
          "拱桥的弧形结构能够把竖向压力沿拱轴方向传递到两端。学生需要用自己的语言解释“为什么拱桥能把压力传递到两端”，并把答案与桥基稳定联系起来。",
        mediaType: "text",
      },
    ],
  },
  {
    id: "repair",
    title: "第四课：桥如何修",
    subtitle: "古桥病害与AI修复探究",
    duration: "10分钟",
    objectives: ["识别古桥常见病害", "理解文物保护中的修复原则"],
    keyPoints: ["石材裂缝", "桥面磨损", "小拱堵塞", "最小干预", "可逆性保护"],
    difficulty: ["平衡文物真实性与结构安全", "避免把保护误解为简单翻新"],
    route: "/lessons/repair",
    status: "not-started",
    relatedBridgeId: "zhaozhou",
    sections: [
      {
        heading: "病害识别：从现象到成因",
        content:
          "古桥可能出现石材裂缝、桥面磨损、小拱堵塞、水蚀冲刷和栏板缺损等问题。学习者需要先观察病害位置和表现，再判断它可能影响文化价值、通行安全还是结构稳定。",
        mediaType: "repair",
      },
      {
        heading: "修复原则：不是把旧桥变新",
        content:
          "古桥修复应遵循最小干预、修旧如旧、结构安全和可逆性保护。课堂强调保护历史信息与结构安全的平衡，避免以“外观崭新”作为唯一目标。",
        mediaType: "repair",
      },
      {
        heading: "AI探究：生成建议并进行评价",
        content:
          "AI虚拟修复模块会根据病害点和修复原则生成建议。学习者需要判断建议是否体现文物保护原则，并说明自己为什么认可或修正该建议。",
        mediaType: "ai",
      },
    ],
  },
  {
    id: "report",
    title: "第五课：我学会了什么",
    subtitle: "AI测评与我的学习记录",
    duration: "10分钟",
    objectives: ["完成课程测评", "阅读本机学习记录并规划复习路径"],
    keyPoints: ["自动评分", "错题知识点", "学习建议", "本机学习记录"],
    difficulty: ["根据反馈定位薄弱环节", "把学习表现转化为下一步行动"],
    route: "/lessons/report",
    status: "not-started",
    relatedBridgeId: "zhaozhou",
    sections: [
      {
        heading: "练习测评：从知识记忆到结构理解",
        content:
          "测评题覆盖中国古桥类型、赵州桥敞肩拱、拱桥受力路径、古桥保护和传统建筑工程智慧。题目不仅检查记忆，还要求学生解释结构与功能之间的关系。",
        mediaType: "quiz",
      },
      {
        heading: "我的学习记录：只汇总真实操作",
        content:
          "我的学习记录只汇总当前浏览器中真实发生的课程访问、实验操作、测评结果和AI提问。没有真实数据时，页面会显示空状态，引导学习者先完成对应任务。",
        mediaType: "quiz",
      },
      {
        heading: "复盘行动：从记录回到课程",
        content:
          "测评完成后，系统会记录错题知识点和最近一次成绩。学习者可以据此返回课程、3D结构拆解、受力实验或AI助教继续复习。",
        mediaType: "text",
      },
    ],
  },
];

export const learningPath: LearningPathItem[] = [
  {
    title: "课程导入",
    description: "建立古桥类型、历史背景与学习问题。",
    route: "/lessons/intro",
  },
  {
    title: "结构讲授",
    description: "以赵州桥为核心案例理解敞肩拱。",
    route: "/lessons/structure",
  },
  {
    title: "可视化探究",
    description: "进入3D拆解与受力实验，把抽象知识转化为可观察过程。",
    route: "/lessons/force",
  },
  {
    title: "AI辅助学习",
    description: "通过助教答疑、修复探究和练习测评形成反馈。",
    route: "/lessons/repair",
  },
];

export const recommendedTasks = [
  "完成第二课结构导学，重点记录主拱与小拱的功能差异。",
  "进入赵州桥3D结构拆解，观察桥面、主拱、小拱、桥基、栏板的教学说明。",
  "预习第三课受力实验，思考压力为什么会沿拱形传向两端。",
];

export function getLessonById(id: string | undefined) {
  return lessons.find((lesson) => lesson.id === id);
}

export function getLessonIndex(id: string | undefined) {
  return lessons.findIndex((lesson) => lesson.id === id);
}

export function getLessonProgress(status: Lesson["status"]) {
  if (status === "completed") {
    return 100;
  }

  if (status === "in-progress") {
    return 20;
  }

  return 0;
}
