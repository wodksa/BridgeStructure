export type ReportSummary = {
  progress: number;
  score: number;
  advice: string;
};

export function getEmptyReportSummary(): ReportSummary {
  return {
    progress: 0,
    score: 0,
    advice: "暂无学习记录，请先进入课程或实验页面。",
  };
}
