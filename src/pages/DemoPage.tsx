import PlaceholderPanel from "../components/ui/PlaceholderPanel";

export default function DemoPage() {
  return (
    <PlaceholderPanel
      title="学习流程"
      description="本项目的核心学习流程已整合到课程总览、实验、测评和我的学习记录页面中。"
      focus={["从课程总览进入学习。", "按课程、实验、测评、记录形成学习闭环。", "页面文案保持教学导向。"]}
    />
  );
}
