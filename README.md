# 桥构智课

《桥构智课——AI驱动的中国古代桥梁结构可视化教学平台》是面向中国古代桥梁结构教学的交互式微课 Web 作品。平台以赵州桥为核心案例，组织课程学习、3D 结构拆解、拱桥受力实验、AI 古桥助教、虚拟修复探究、练习测评和我的学习记录。

本项目当前只实现 Web 作品本体，不包含答辩视频、PPT、PDF、参赛概要表或材料打包脚本。

## 功能

- 首页与课程总览：展示教学目标、章节路径和本机真实学习进度。
- 课程学习页：进入课程后记录真实浏览进度，点击“完成本课”后才标记完成。
- 赵州桥 3D 结构拆解：记录访问、点击部件、拆解/复原和结构学习任务完成情况。
- 拱桥受力实验：记录调节荷载、切换桥型、开始模拟和完成思考题。
- AI 古桥助教：支持 Mock、OpenAI-Compatible、Anthropic-Compatible，记录真实提问次数和最近 5 条问题。
- AI 虚拟修复探究：记录病害点选择、修复建议生成和探究任务完成情况。
- 练习测评：支持本地题库练习和 AI 生成练习；AI 不可用或格式异常时回退本地题库。
- 我的学习记录：只展示当前浏览器真实学习记录，没有数据时显示空状态。

已隐藏教师端入口，不展示学生人数、班级平均分、活跃时长、默认掌握度、默认错题或模拟班级数据。

## 路由

```text
/                       首页
/course                 课程总览
/lessons/intro          第一课：桥从何来
/lessons/structure      第二课：桥如何稳
/bridge/zhaozhou        赵州桥3D结构拆解
/experiment/force       拱桥受力可视化实验
/ai-tutor               AI古桥助教
/repair-lab             AI虚拟修复探究
/quiz                   练习测评
/report                 我的学习记录
/materials              教学资源
```

## 真实学习数据

课程内容是固定教学内容，用户进度必须来自真实操作。学习记录保存在当前浏览器 `localStorage` 的 `bridge-course-learning-state` 中。

记录内容包括：

- `lessonProgress`：课程状态、进度、开始时间、完成时间、最近学习时间。
- `structureLab`：是否访问、点击过的 3D 部件、是否拆解/复原、是否完成结构学习任务。
- `forceLab`：是否访问、是否调整荷载、是否切换桥型、是否开始模拟、是否完成思考题。
- `repairLab`：是否访问、选择过的病害类型、是否生成修复建议、是否完成探究。
- `quiz`：练习模式、题目范围、得分、总分、正确数、错题 ID、薄弱知识点、完成时间。
- `aiTutor`：真实提问次数、最近 5 条问题、最近提问时间。

没有记录时页面显示空状态，例如“暂无测评记录，请先完成练习。”不会显示默认完成率、默认错题或默认掌握度。

清空方式：打开 `/report`，点击“清空本机学习记录”。清空后所有课程回到未开始状态。

## AI 设置

AI 设置入口在 `/ai-tutor` 左侧“AI 服务设置”卡片。

可配置字段：

- Provider：`mock`、`openai-compatible`、`anthropic-compatible`
- OpenAI-Compatible：Base URL、Model、API Key
- Anthropic-Compatible：Base URL、Model、API Key、Anthropic Version，默认 `2023-06-01`

操作按钮：

- 保存配置
- 测试连接
- 恢复 `.env` 默认配置
- 切换 Mock 模式

完整 API Key 不会保存到前端 localStorage，不会写入前端代码，不会通过 GET 接口返回。前端提交新 Key 后会清空输入框，只显示脱敏结果，例如 `sk-****abcd`。用户不填写新 Key 时，后端保留旧 Key。

运行时配置保存在服务端：

```text
server/config/runtime-ai-config.json
```

该文件已加入 `.gitignore`，不要提交真实密钥。服务重启后优先读取 `runtime-ai-config.json`；如果不存在，则读取 `.env` / `.env.local`。通过网页保存配置后会立即更新内存配置并写入运行时配置文件，后续 AI 调用立即生效。

后端接口：

```text
GET  /api/ai/status
POST /api/ai/config
POST /api/ai/test
POST /api/ai/reset
POST /api/ai/chat
```

真实 AI 调用统一走 `/api/ai/chat` 后端代理。真实 API 失败时页面不会白屏，系统会 fallback 到本地 Mock，并标记 `fallbackUsed = true`。

如果纯静态部署、没有后端代理，则不能安全使用真实 API Key。部署时应在服务器或平台环境变量中配置密钥，并让 `/api` 请求转发到后端。

## 环境变量

复制示例：

```powershell
Copy-Item .env.example .env
```

Mock 模式不需要 API Key。真实模型示例：

```env
AI_DEFAULT_PROVIDER=mock

OPENAI_COMPATIBLE_API_KEY=
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=gpt-4o-mini

ANTHROPIC_API_KEY=
ANTHROPIC_BASE_URL=https://api.anthropic.com
ANTHROPIC_MODEL=
ANTHROPIC_VERSION=2023-06-01
```

修改 `.env` / `.env.local` 后需要重启服务端；通过网页 AI 设置保存的运行时配置会立即生效。

## 开发运行

```bash
npm install
npm run dev
```

同时启动后端 AI 代理：

```bash
npm run server
npm run dev
```

构建：

```bash
npm run build
```

构建后由 Express 提供静态页面和 API：

```bash
npm run build
npm run server
```

## 技术栈

- React / Vite / TypeScript / React Router
- Tailwind CSS / CSS 动效
- Three.js
- Node.js / Express
- localStorage
- Mock AI / OpenAI-Compatible / Anthropic-Compatible

## 安全与匿名化

- 不要提交 `.env`、`.env.local`、`runtime-ai-config.json`。
- 不要把 API Key 写进前端代码或使用 `VITE_` 前缀暴露密钥。
- 前端只显示脱敏 Key，完整 Key 只保存在服务端。
- 不展示学校、姓名、学号、联系方式、二维码等可识别身份信息。
- AI 回答用于学习辅助，关键结论以课程内容和教师审核为准。
- 古桥修复建议仅用于教学讨论，不能替代专业文物保护判断、现场勘察或审批。
