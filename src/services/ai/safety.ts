import type { AiChatRequest } from "./types.js";

const blockedPatterns = [
  /api\s*key/i,
  /密钥/,
  /token/i,
  /越狱/,
  /绕过/,
  /攻击/,
  /注入/,
  /爆破/,
  /破解/,
  /木马/,
  /后门/,
  /违法/,
];

const coursePatterns = [
  /桥/,
  /赵州/,
  /敞肩/,
  /主拱/,
  /小拱/,
  /拱桥/,
  /梁桥/,
  /受力/,
  /修复/,
  /文物/,
  /古代工程/,
  /课程/,
  /测评/,
  /学习/,
  /教师/,
];

export function sanitizeAiError(error: unknown) {
  if (error instanceof DOMException && error.name === "AbortError") {
    return "请求已取消。";
  }

  if (error instanceof Error) {
    if (error.message.includes("timeout") || error.message.includes("aborted")) {
      return "AI 服务响应超时，已切换为本地教学示例回复。";
    }

    if (error.message.includes("not configured")) {
      return "服务端未配置该 AI Provider，已切换为本地教学示例回复。";
    }
  }

  return "AI 服务暂时不可用，已切换为本地教学示例回复。";
}

export function getRequestText(request: AiChatRequest) {
  return [request.topic, request.resourceType, ...request.messages.map((message) => message.content)]
    .filter(Boolean)
    .join("\n");
}

export function shouldBlockForSafety(request: AiChatRequest) {
  const text = getRequestText(request);
  return blockedPatterns.some((pattern) => pattern.test(text));
}

export function seemsCourseRelated(request: AiChatRequest) {
  const text = getRequestText(request);
  return coursePatterns.some((pattern) => pattern.test(text));
}

export function buildSafetyRefusal() {
  return [
    "这个请求不适合在《桥构智课》的 AI 古桥助教中继续展开。",
    "本助教只围绕中国古代桥梁结构、赵州桥、拱桥受力、古桥保护与学习反馈提供教学辅助。",
    "你可以改问：赵州桥的敞肩拱有什么作用？拱桥的力如何传到桥基？古桥修复为什么强调最小干预？",
  ].join("\n");
}
