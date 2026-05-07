import type { FeatureItem } from "../types";

export const coreFeatures: FeatureItem[] = [
  {
    title: "AI引导式讲解",
    description: "围绕古桥结构知识进行分层讲解、答疑引导和学习建议生成。",
    detail: "默认支持本地可运行模式，让 AI 始终服务课程理解与学习反馈。",
  },
  {
    title: "3D桥梁结构拆解",
    description: "以典型古桥结构为教学对象，将桥面、栏杆、桥墩等部件转化为可观察对象。",
    detail: "让学习者从“看见古桥”走向“理解古桥如何稳定”。",
  },
  {
    title: "受力可视化实验",
    description: "用动态路径和参数选择解释拱桥压力传递方向。",
    detail: "服务工程原理启蒙，明确属于教学简化可视化模型。",
  },
  {
    title: "我的学习记录",
    description: "只汇总当前浏览器真实发生的课程、实验、测评和AI提问记录。",
    detail: "没有数据时显示空状态，引导学生回到对应学习任务。",
  },
];

export const capabilityTags = ["AI助教", "3D拆解", "受力实验", "学习记录"];
