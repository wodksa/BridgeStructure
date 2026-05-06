import PlaceholderPanel from "../components/ui/PlaceholderPanel";

type LessonPageProps = {
  title: string;
  summary: string;
};

export default function LessonPage({ title, summary }: LessonPageProps) {
  return (
    <PlaceholderPanel
      title={title}
      description={summary}
      focus={["课程讲授内容将在后续阶段完善。", "本页面保留路由入口，便于学习流程连续跳转。", "页面文案保持中文与教学导向。"]}
    />
  );
}
