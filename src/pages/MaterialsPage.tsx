import PlaceholderPanel from "../components/ui/PlaceholderPanel";

export default function MaterialsPage() {
  return (
    <PlaceholderPanel
      title="教学材料"
      description="本页面作为课程资源入口，后续可整理课堂讲义、结构观察记录表、实验任务单和复习资料。"
      focus={["资源内容只服务课堂学习与系统使用。", "素材建议使用自制、开源或授权来源。", "不在产品内展示身份信息或无关外部资料。"]}
    />
  );
}
