import { CheckCircle2, RefreshCcw, RotateCcw, Save, ServerCog, Wifi, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  getAiStatus,
  resetAiConfig,
  saveAiConfig,
  setSelectedAiProvider,
  testAiConnection,
  type AiProviderName,
  type AiRuntimeMeta,
  type AiStatusResponse,
} from "../../services/ai";
import AIGeneratingButton from "./AIGeneratingButton";

const providerLabels: Record<AiProviderName, string> = {
  mock: "Mock",
  "openai-compatible": "OpenAI-Compatible",
  "anthropic-compatible": "Anthropic-Compatible",
};

type AIProviderSettingsProps = {
  lastMeta?: AiRuntimeMeta | null;
  onProviderChange?: (provider: AiProviderName) => void;
};

function keyStatus(maskedApiKey: string) {
  return maskedApiKey ? `已配置：${maskedApiKey}` : "未配置";
}

export default function AIProviderSettings({ lastMeta, onProviderChange }: AIProviderSettingsProps) {
  const [status, setStatus] = useState<AiStatusResponse | null>(null);
  const [provider, setProvider] = useState<AiProviderName>("mock");
  const [openaiBaseUrl, setOpenaiBaseUrl] = useState("https://api.openai.com/v1");
  const [openaiModel, setOpenaiModel] = useState("gpt-4o-mini");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [anthropicBaseUrl, setAnthropicBaseUrl] = useState("https://api.anthropic.com");
  const [anthropicModel, setAnthropicModel] = useState("");
  const [anthropicApiKey, setAnthropicApiKey] = useState("");
  const [anthropicVersion, setAnthropicVersion] = useState("2023-06-01");
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState("尚未测试");

  const currentModel = useMemo(() => {
    if (provider === "mock") {
      return "本地规则知识库";
    }

    return provider === "openai-compatible" ? openaiModel || "未配置模型" : anthropicModel || "未配置模型";
  }, [anthropicModel, openaiModel, provider]);

  const currentBaseUrl = useMemo(() => {
    if (provider === "mock") {
      return "local";
    }

    return provider === "openai-compatible" ? openaiBaseUrl : anthropicBaseUrl;
  }, [anthropicBaseUrl, openaiBaseUrl, provider]);

  const applyStatus = (nextStatus: AiStatusResponse) => {
    setStatus(nextStatus);
    const nextProvider = nextStatus.currentProvider ?? "mock";
    setProvider(nextProvider);
    setSelectedAiProvider(nextProvider);
    onProviderChange?.(nextProvider);
    setOpenaiBaseUrl(nextStatus.openaiCompatible?.baseUrl ?? "https://api.openai.com/v1");
    setOpenaiModel(nextStatus.openaiCompatible?.model ?? "gpt-4o-mini");
    setAnthropicBaseUrl(nextStatus.anthropic?.baseUrl ?? "https://api.anthropic.com");
    setAnthropicModel(nextStatus.anthropic?.model ?? "");
    setAnthropicVersion(nextStatus.anthropic?.version ?? "2023-06-01");
    setOpenaiApiKey("");
    setAnthropicApiKey("");
  };

  const refreshStatus = async () => {
    setLoadingStatus(true);
    try {
      applyStatus(await getAiStatus());
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    void refreshStatus();
    // 初次挂载读取后端运行时 AI 配置。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectProvider = (nextProvider: AiProviderName) => {
    setProvider(nextProvider);
    setMessage(`已选择 ${providerLabels[nextProvider]}，点击“保存配置”后生效。`);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("正在保存配置...");
    try {
      const nextStatus = await saveAiConfig({
        provider,
        forceMock: provider === "mock",
        openaiCompatible: {
          baseUrl: openaiBaseUrl,
          model: openaiModel,
          apiKey: openaiApiKey,
        },
        anthropic: {
          baseUrl: anthropicBaseUrl,
          model: anthropicModel,
          version: anthropicVersion,
          apiKey: anthropicApiKey,
        },
      });
      applyStatus(nextStatus);
      setMessage("保存成功，配置已立即生效。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败，请检查配置。");
    } finally {
      setSaving(false);
    }
  };

  const isConfiguredProvider = (targetProvider: AiProviderName) => {
    if (targetProvider === "mock") {
      return true;
    }

    return targetProvider === "openai-compatible"
      ? Boolean(status?.openaiCompatible?.configured)
      : Boolean(status?.anthropic?.configured);
  };

  const handleTest = async () => {
    const providerToTest = provider;

    if (providerToTest !== "mock" && !isConfiguredProvider(providerToTest)) {
      const hasUnsavedKey =
        providerToTest === "openai-compatible" ? Boolean(openaiApiKey.trim()) : Boolean(anthropicApiKey.trim());
      setMessage(hasUnsavedKey ? "请先保存配置，再测试连接。" : "请先配置 API Key 并保存，再测试真实模型连接。");
      return;
    }

    setTesting(true);
    setMessage("正在测试连接...");
    try {
      const result = await testAiConnection(providerToTest, undefined, providerToTest === "mock");
      setMessage(result.message);
      await refreshStatus();
    } catch {
      setMessage("连接失败，系统将自动切换为本地教学示例回复。");
    } finally {
      setTesting(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setMessage(configReadonly ? "正在恢复服务端环境变量配置..." : "正在恢复 .env 默认配置...");
    try {
      applyStatus(await resetAiConfig());
      setMessage(configReadonly ? "已恢复服务端环境变量配置。" : "已恢复服务端 .env 默认配置。");
    } catch {
      setMessage(configReadonly ? "恢复失败，请检查 Vercel 环境变量配置。" : "恢复失败，请检查服务端配置文件权限。");
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchMock = async () => {
    setProvider("mock");
    setSaving(true);
    setMessage("正在切换 Mock 模式...");
    try {
      applyStatus(await saveAiConfig({ provider: "mock", forceMock: true }));
      setMessage("已切换为本地模拟 AI。");
    } catch {
      setMessage("切换失败，请稍后再试。");
    } finally {
      setSaving(false);
    }
  };

  const configuredText =
    provider === "openai-compatible"
      ? keyStatus(status?.openaiCompatible?.maskedApiKey ?? "")
      : provider === "anthropic-compatible"
        ? keyStatus(status?.anthropic?.maskedApiKey ?? "")
        : "无需 API Key";
  const openaiMaskedApiKey = status?.openaiCompatible?.maskedApiKey ?? "";
  const anthropicMaskedApiKey = status?.anthropic?.maskedApiKey ?? "";
  const configReadonly = status?.configReadonly ?? false;
  const runtimeModeLabel = status?.runtimeMode === "vercel" ? "Vercel Functions" : "本地服务";

  return (
    <div className="rounded-2xl border border-bronze-500/18 bg-rice-50/95 p-4 text-ink-950 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-jade-500">
            <ServerCog size={15} aria-hidden="true" />
            AI 服务设置
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            {configReadonly
              ? "公网部署只读取服务端环境变量，不接收浏览器提交的 API Key。"
              : "完整 API Key 只提交给后端保存，前端只显示脱敏结果。"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshStatus()}
          className="grid h-8 w-8 place-items-center rounded-lg border border-bronze-500/18 bg-white text-slate-600 transition hover:border-jade-500/34 hover:text-ink-950"
          aria-label="刷新AI配置状态"
          title="刷新AI配置状态"
        >
          <RefreshCcw size={14} className={loadingStatus ? "animate-spin" : ""} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid gap-2">
        {(Object.keys(providerLabels) as AiProviderName[]).map((item) => {
          const configured =
            item === "mock" ||
            (item === "openai-compatible" ? status?.openaiCompatible?.configured : status?.anthropic?.configured);
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleSelectProvider(item)}
              className={[
                "flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition",
                provider === item
                  ? "border-jade-500/38 bg-jade-500/12 text-ink-950 shadow-[0_14px_34px_rgba(47,111,115,0.12)]"
                  : "border-bronze-500/16 bg-white text-slate-700 hover:border-jade-500/28",
              ].join(" ")}
            >
              <span className="font-semibold">{providerLabels[item]}</span>
              <span className={configured ? "text-jade-600" : "text-bronze-600"}>{configured ? "可用" : "未配置"}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-bronze-500/16 bg-white p-3 text-xs leading-6 text-slate-700">
        <p>当前 Provider：{providerLabels[provider]}</p>
        <p>运行环境：{runtimeModeLabel}</p>
        <p>当前模型：{currentModel}</p>
        <p>当前 Base URL：{currentBaseUrl}</p>
        <p>API Key 状态：{configuredText}</p>
        <p>
          最近调用：
          {status?.lastCall
            ? `${status.lastCall.success ? "连接成功" : status.lastCall.fallbackUsed ? "已降级 Mock" : "连接失败"} · ${new Date(status.lastCall.time).toLocaleString("zh-CN")}`
            : "尚未测试"}
        </p>
        {lastMeta ? (
          <p>页面最近回复：{lastMeta.fallbackUsed ? "已降级 Mock" : `${providerLabels[lastMeta.provider]} 正常返回`}</p>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          OpenAI-Compatible Base URL
          <input value={openaiBaseUrl} onChange={(event) => setOpenaiBaseUrl(event.target.value)} className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none focus:border-jade-500/36" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          OpenAI-Compatible Model
          <input value={openaiModel} onChange={(event) => setOpenaiModel(event.target.value)} className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none focus:border-jade-500/36" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          OpenAI-Compatible API Key
          <input
            type="password"
            value={openaiApiKey}
            onChange={(event) => setOpenaiApiKey(event.target.value)}
            disabled={configReadonly}
            placeholder={
              configReadonly
                ? "请在 Vercel 环境变量中配置"
                : openaiMaskedApiKey
                  ? `已配置：${openaiMaskedApiKey}`
                  : "未配置"
            }
            className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none placeholder:text-slate-400 focus:border-jade-500/36 disabled:bg-slate-100 disabled:text-slate-400"
          />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          Anthropic-Compatible Base URL
          <input value={anthropicBaseUrl} onChange={(event) => setAnthropicBaseUrl(event.target.value)} className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none focus:border-jade-500/36" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          Anthropic-Compatible Model
          <input value={anthropicModel} onChange={(event) => setAnthropicModel(event.target.value)} className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none focus:border-jade-500/36" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          Anthropic Version
          <input value={anthropicVersion} onChange={(event) => setAnthropicVersion(event.target.value)} className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none focus:border-jade-500/36" />
        </label>
        <label className="grid gap-1 text-xs font-semibold text-slate-700">
          Anthropic-Compatible API Key
          <input
            type="password"
            value={anthropicApiKey}
            onChange={(event) => setAnthropicApiKey(event.target.value)}
            disabled={configReadonly}
            placeholder={
              configReadonly
                ? "请在 Vercel 环境变量中配置"
                : anthropicMaskedApiKey
                  ? `已配置：${anthropicMaskedApiKey}`
                  : "未配置"
            }
            className="rounded-xl border border-bronze-500/16 bg-white px-3 py-2 text-sm font-normal text-ink-950 outline-none placeholder:text-slate-400 focus:border-jade-500/36 disabled:bg-slate-100 disabled:text-slate-400"
          />
        </label>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => void handleSave()} disabled={saving} className="btn-primary px-3 py-2 text-xs disabled:opacity-60">
          <Save size={14} aria-hidden="true" />
          保存配置
        </button>
        <AIGeneratingButton
          icon={Wifi}
          label="测试连接"
          loading={testing}
          loadingLabel="正在测试"
          onClick={() => void handleTest()}
          variant="light"
          className="px-3 py-2 text-xs"
        />
        <button type="button" onClick={() => void handleReset()} disabled={saving} className="btn-ghost px-3 py-2 text-xs disabled:opacity-60">
          <RotateCcw size={14} aria-hidden="true" />
          恢复 .env
        </button>
        <button type="button" onClick={() => void handleSwitchMock()} disabled={saving} className="btn-ghost px-3 py-2 text-xs disabled:opacity-60">
          切换 Mock
        </button>
      </div>

      <p
        className={[
          "mt-3 flex gap-2 rounded-xl border p-3 text-xs leading-6",
          message.includes("成功") || message.includes("Mock") || message.includes("生效")
            ? "border-jade-500/18 bg-jade-500/10 text-jade-700"
            : message.includes("失败")
              ? "border-red-500/18 bg-red-500/10 text-red-700"
              : "border-bronze-500/18 bg-bronze-500/10 text-slate-700",
        ].join(" ")}
      >
        {message.includes("失败") ? <XCircle className="mt-1 shrink-0" size={14} aria-hidden="true" /> : <CheckCircle2 className="mt-1 shrink-0" size={14} aria-hidden="true" />}
        {message}
      </p>
    </div>
  );
}
