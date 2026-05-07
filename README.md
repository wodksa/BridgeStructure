# 桥构智课

《桥构智课——AI驱动的中国古代桥梁结构可视化教学平台》是面向中国古代桥梁结构教学的交互式微课 Web 作品。平台以赵州桥为核心案例，把课程学习、3D 结构拆解、拱桥受力实验、AI 古桥助教、虚拟修复探究、练习测评和本机学习记录串成一条教学闭环。

当前仓库只包含 Web 作品本体，不包含答辩视频、PPT、PDF、参赛信息表或材料打包脚本。

## 核心功能

- 首页与课程总览：展示作品定位、课程章节、学习路径和当前浏览器中的真实学习进度。
- 课程学习页：用户进入课程后记录学习行为，点击“完成本课”后才标记课程完成。
- 古桥 3D 结构拆解：支持桥面、栏杆、桥墩等部件观察、点击、拆解、复原和教学提示。
- 拱桥受力可视化实验：支持调整荷载、桥型状态并观察简化受力路径，强调教学演示用途。
- AI 古桥助教：支持分层讲解、快捷提问、自动出题、学习建议和本地 Mock 降级。
- AI 虚拟修复探究：围绕古桥病害、保护原则和修复建议组织探究式学习任务。
- 练习测评：支持本地题库练习和 AI 生成练习，AI 不可用或格式异常时自动回退本地题库。
- 我的学习记录：只展示当前浏览器真实产生的学习记录，没有数据时显示空状态。

当前版本不开放教师端或班级学情入口，避免在没有登录、班级系统和后端学习采集的情况下展示模拟班级数据。

## 主要页面

```text
/                  首页
/course            课程总览
/bridge/zhaozhou   古桥 3D 结构拆解
/lab/force         拱桥受力可视化实验
/ai-tutor          AI 古桥助教与 AI 设置
/repair-lab        AI 虚拟修复探究
/quiz              练习测评
/report            我的学习记录
```

## 真实学习记录

课程内容是固定教学内容，用户进度必须来自真实操作。学习记录保存在当前浏览器 `localStorage` 的 `bridge-course-learning-state` 中，JSON 解析失败时会恢复为空状态，不使用假数据兜底。

本机学习记录包括：

- 课程进度、课程状态、最近学习时间和完成时间；
- 3D 结构拆解访问记录、点击过的结构部件、拆解/复原和任务完成情况；
- 受力实验访问记录、荷载调整、桥型切换、模拟启动和问题完成情况；
- 修复探究访问记录、选择过的病害类型、修复建议生成和任务完成情况；
- 测评模式、题目范围、得分、错题、薄弱知识点和完成时间；
- AI 助教真实提问次数、最近 5 条问题和最近提问时间。

没有记录时页面显示空状态，例如“暂无测评记录，请先完成练习。”、“暂无 AI 提问记录，请先向 AI 助教提问。”，不会显示默认掌握度、默认错题、默认完成率、模拟学生人数或班级平均分。

清空方式：进入 `/report`，点击“清空本机学习记录”。清空后课程回到未开始状态。

## AI 与密钥安全

平台默认支持本地 Mock AI，无 API Key 也可以完整演示。用户可在 `/ai-tutor` 的“AI 服务设置”中切换当前使用的 AI 模式：

- Provider：`mock`、`openai-compatible`、`anthropic-compatible`
- OpenAI-Compatible：Base URL、Model、API Key
- Anthropic-Compatible：Base URL、Model、API Key、Anthropic Version

本地开发需要真实模型时，可在页面填写并保存配置；公网部署需要真实模型时，应优先使用服务器环境变量。

所有真实 AI 调用都通过后端 `/api/ai/chat` 代理。真实 API 失败时页面不会白屏，会自动回退到本地 Mock，并标记本次调用使用了降级。

API Key 安全规则：

- 前端不保存完整 API Key，不写入 localStorage，不写入打包产物；
- GET 接口不会返回完整 API Key；
- 前端只显示脱敏结果，例如 `sk-****abcd`；
- API Key 输入框使用密码框，已配置时不会把真实 Key 回填；
- 用户不填写新 Key 时，后端保留旧 Key；
- 本地服务中，用户填写新 Key 并保存后，完整 Key 只保存在服务端运行时配置中；
- Vercel 公网部署中，页面不接收浏览器提交的完整 Key，只读取 Vercel 服务端环境变量。

运行时配置文件：

```text
server/config/runtime-ai-config.json
```

该文件已加入 `.gitignore`，不要提交真实密钥。服务启动时优先读取 `runtime-ai-config.json`；如果文件不存在，再读取 `.env` / `.env.local`。通过页面保存的配置会立即更新内存配置并写入运行时配置文件。

公网部署必须保留后端代理，不能把真实 API Key 放进前端代码、`VITE_` 变量或浏览器存储。Vercel 部署时由 `api/` 目录中的 Vercel Functions 承接 `/api/ai/*` 请求；公网模式只读取 Vercel 服务端环境变量，不接收浏览器提交的完整 API Key。

## Vercel 公网部署

本仓库已包含 Vercel 适配文件：

```text
vercel.json                  Vite 构建、SPA 回退路由、API 缓存头
.vercelignore                排除本地密钥、运行时配置、截图和构建缓存
api/health.ts                健康检查
api/ai/status.ts             AI 配置状态
api/ai/chat.ts               AI 聊天代理
api/ai/test.ts               AI 连接测试
api/ai/config.ts             AI Provider 切换
api/ai/reset.ts              恢复服务端环境变量配置
```

推荐部署流程：

```bash
npm install
npm run build
npx vercel link --yes --project qiaogou-zhike
npx vercel deploy --prod
```

也可以使用脚本：

```bash
npm run vercel:build
npm run vercel:deploy
```

部署完成后建议检查：

```text
https://你的域名/api/health
https://你的域名/api/ai/status
https://你的域名/ai-tutor
https://你的域名/bridge/zhaozhou
```

如果当前开发环境已经接入 Vercel 官方 MCP，可优先用 MCP 创建项目、触发部署、查看 Functions 日志和排查错误。若客户端没有暴露 Vercel MCP 工具，可使用 Vercel CLI 完成同样流程：

```bash
npx vercel whoami
npx vercel ls
npx vercel logs <deployment-url>
npx vercel inspect <deployment-url>
```

## Vercel 环境变量

Mock 模式无需配置密钥，评委访问时也能完整演示。若需要真实模型，请只在 Vercel Project Settings 的 Environment Variables 中配置，且不要使用 `VITE_` 前缀：

```env
AI_DEFAULT_PROVIDER=mock

OPENAI_COMPATIBLE_API_KEY=
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=gpt-4o-mini

ANTHROPIC_API_KEY=
ANTHROPIC_BASE_URL=https://api.anthropic.com
ANTHROPIC_MODEL=
ANTHROPIC_VERSION=2023-06-01

AI_REQUEST_TIMEOUT_MS=30000
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=1200
```

说明：

- `AI_DEFAULT_PROVIDER=mock` 适合无密钥演示；
- 使用真实模型时，建议将 `AI_DEFAULT_PROVIDER` 明确改为 `openai-compatible` 或 `anthropic-compatible`；
- 如果服务器环境中已经配置了真实 Provider 的 API Key，即使 `AI_DEFAULT_PROVIDER` 仍为 `mock`，后端也会自动优先选择已配置的真实 Provider；
- 如需在已配置真实 Key 的情况下强制演示 Mock，可在前端选择 Mock 并保存，或设置 `AI_FORCE_MOCK=true`；
- Vercel Functions 会自动识别 `VERCEL` / `VERCEL_ENV`，进入只读环境变量模式；
- `server/config/runtime-ai-config.json` 只用于本地服务端运行时配置，已被 `.gitignore` 和 `.vercelignore` 排除。

## 自有服务器部署

香港服务器或其他自有服务器不要只上传 `dist` 静态目录。真实 AI 必须经过 Node/Express 后端代理，确保 `/api/ai/*` 请求由本项目后端处理。

推荐流程：

```bash
npm ci
npm run build
PORT=8787 npm run server
```

也可以用 PM2 或 systemd 常驻运行 `npm run server`。如果使用 Nginx，最简单做法是把站点请求整体反向代理到 Node 服务：

```nginx
location / {
  proxy_pass http://127.0.0.1:8787;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

服务器根目录 `.env` 或进程环境变量中至少配置一组真实 Provider：

```env
AI_DEFAULT_PROVIDER=anthropic-compatible
ANTHROPIC_API_KEY=你的服务端密钥
ANTHROPIC_BASE_URL=https://api.anthropic.com
ANTHROPIC_MODEL=你的模型名
ANTHROPIC_VERSION=2023-06-01
```

OpenAI-Compatible 服务使用：

```env
AI_DEFAULT_PROVIDER=openai-compatible
OPENAI_COMPATIBLE_API_KEY=你的服务端密钥
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=你的模型名
```

部署后先访问：

```text
https://你的域名/api/ai/status
```

正常情况下应看到 `currentProvider` 为真实 Provider，`configured` 为 `true`，`maskedApiKey` 为脱敏密钥。如果仍然是 `mock`，说明服务器没有读到环境变量、没有重启后端进程，或 `/api/ai/status` 没有打到 Node 后端。

Linux 服务器也可以使用仓库内的一键脚本：

```bash
chmod +x scripts/linux/*.sh
PORT=8787 ./scripts/linux/start.sh
./scripts/linux/stop.sh
PORT=8787 ./scripts/linux/restart.sh
```

对应 npm 命令：

```bash
npm run linux:start
npm run linux:stop
npm run linux:restart
```

脚本会把 PID 和日志写入 `.runtime/`，该目录已被 `.gitignore` 排除。默认启动时会执行 `npm run build`，如果只想重启服务不重新构建，可以使用：

```bash
SKIP_BUILD=1 PORT=8787 ./scripts/linux/restart.sh
```

## AI 输出体验

AI 回复内容支持 Markdown 渲染。所有 AI 输出区域使用固定展示框，内容较长时在框内滚动，不会把相邻面板或整页布局拉长。AI 生成按钮在请求期间会显示“正在生成”动画，避免用户误以为页面无响应。

## 环境变量

可从示例文件创建本地环境配置：

```powershell
Copy-Item .env.example .env
```

Mock 模式不需要填写密钥。真实模型常用变量：

```env
AI_DEFAULT_PROVIDER=mock

OPENAI_COMPATIBLE_API_KEY=
OPENAI_COMPATIBLE_BASE_URL=https://api.openai.com/v1
OPENAI_COMPATIBLE_MODEL=

ANTHROPIC_API_KEY=
ANTHROPIC_BASE_URL=https://api.anthropic.com
ANTHROPIC_MODEL=
ANTHROPIC_VERSION=2023-06-01
```

直接修改 `.env` / `.env.local` 后需要重启服务端；通过页面保存的 AI 运行时配置会立即生效。

## 运行方式

安装依赖：

```bash
npm install
```

开发模式建议同时启动后端代理和前端开发服务器：

```bash
npm run server
npm run dev
```

构建检查：

```bash
npm run build
```

构建后启动完整服务：

```bash
npm run build
npm run start
```

默认访问地址：

```text
http://localhost:8787
```

停止或重启本地服务：

```bash
npm run stop
npm run restart
```

## 技术栈

- React / Vite / TypeScript / React Router
- Tailwind CSS / CSS 动画
- Three.js
- Node.js / Express
- localStorage
- Mock AI / OpenAI-Compatible / Anthropic-Compatible

## 常见问题

**刷新二级路由后 404**

`vercel.json` 已配置 SPA 回退到 `index.html`。如果仍然 404，请确认部署使用的是当前仓库根目录，并检查 Vercel 项目中的 Output Directory 是否为 `dist`。

**AI 状态显示 Mock**

若需要真实模型，请在服务端环境变量中配置对应 API Key、Base URL、Model，并重启后端进程。`/api/ai/status` 必须返回真实 Provider 和脱敏 Key；如果这里仍是 `mock`，页面测试连接也只会测试本地教学示例。

**公网页面不能保存 API Key**

这是预期行为。Vercel Functions 运行在只读环境变量模式，页面不会接收浏览器提交的完整密钥，避免评委访问时误输入或泄露密钥。

**真实模型调用失败**

页面会自动降级到本地 Mock。请检查 `/api/ai/status`、Vercel 环境变量、模型名称、Base URL，以及 `npx vercel logs <deployment-url>` 中的 Functions 日志。

**Vercel 构建失败**

先在本地运行 `npm ci` 和 `npm run build`。本项目在 `package.json` 中声明 Node.js `22.x`，请确认 Vercel 项目没有覆盖成不兼容版本。

## 注意事项

- 不要提交 `.env`、`.env.local`、`runtime-ai-config.json` 或真实 API Key。
- 不要把 API Key 写进前端代码，也不要使用 `VITE_` 前缀暴露密钥。
- 页面不得出现学校、姓名、学号、联系方式、二维码等可识别身份信息。
- AI 回答用于学习辅助，关键结论以课程内容和教师审核为准。
- 古桥修复建议仅用于教学探究，不能替代专业文物保护判断、现场勘察或审批。
