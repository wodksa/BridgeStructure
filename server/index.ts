import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAiStatus, handleAiChat, resetAiConfig, testAiConnection, updateAiConfig } from "./aiProxy";
import type { AiChatRequest, AiConfigRequest } from "../src/services/ai/types";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local", override: true });

const app = express();
const port = Number(process.env.PORT ?? 8787);
const dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(dirname, "..");
const distDir = path.join(projectRoot, "dist");

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

app.get("/api/ai/status", (_request, response) => {
  response.json(getAiStatus());
});

app.post("/api/ai/config", (request, response) => {
  try {
    response.json(updateAiConfig(request.body as AiConfigRequest));
  } catch (error) {
    response.status(400).json({
      message: error instanceof Error ? error.message : "AI 配置保存失败，请检查 Provider、Base URL、Model 和 API Key。",
    });
  }
});

app.post("/api/ai/test", async (request, response) => {
  try {
    response.json(await testAiConnection(request.body?.provider));
  } catch {
    response.status(200).json({
      success: false,
      provider: "mock",
      model: "local-rule-knowledge-base",
      reply: "AI 服务暂不可用，已切换为本地教学示例回复。",
      fallbackUsed: true,
      message: "连接失败，系统将自动切换为本地教学示例回复。",
    });
  }
});

app.post("/api/ai/reset", (_request, response) => {
  try {
    response.json(resetAiConfig());
  } catch {
    response.status(500).json({ message: "恢复 .env 默认配置失败，请检查服务端配置文件权限。" });
  }
});

app.post("/api/ai/chat", async (request, response) => {
  try {
    const body = request.body as AiChatRequest;

    if (!body?.scene || !Array.isArray(body.messages)) {
      response.status(400).json({
        content: "请求格式不完整，已切换为本地教学示例回复。",
        provider: "mock",
        model: "local-rule-knowledge-base",
        fallbackUsed: true,
        error: "请求格式不完整。",
      });
      return;
    }

    response.json(await handleAiChat(body));
  } catch {
    response.status(500).json({
      content: "AI 服务暂时不可用，已切换为本地教学示例回复。",
      provider: "mock",
      model: "local-rule-knowledge-base",
      fallbackUsed: true,
      error: "服务端代理处理失败。",
    });
  }
});

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.use(express.static(distDir));
app.get(/.*/, (_request, response) => {
  response.sendFile(path.join(distDir, "index.html"));
});

app.listen(port, () => {
  console.log(`桥构智课 AI 代理服务已启动：http://localhost:${port}`);
});
