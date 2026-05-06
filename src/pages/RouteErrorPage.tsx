import { AlertTriangle, ArrowRight, RefreshCcw } from "lucide-react";
import { Link, useRouteError } from "react-router-dom";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "页面运行时遇到异常。";
}

export default function RouteErrorPage() {
  const error = useRouteError();

  return (
    <section className="page-surface min-h-screen px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-3xl rounded-[1.75rem] border border-bronze-500/18 bg-rice-50/95 p-8 text-center shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-bronze-500/12 text-bronze-600">
          <AlertTriangle size={26} aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-semibold tracking-[0.16em] text-bronze-500">页面异常</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink-950">当前页面没有正常加载</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
          系统已拦截异常，避免出现默认错误页。可刷新页面，或返回课程总览继续学习。
        </p>
        <p className="mt-4 rounded-2xl border border-slate-500/12 bg-slate-500/6 p-4 text-left text-xs leading-6 text-slate-500">
          错误信息：{getErrorMessage(error)}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => window.location.reload()} className="btn-secondary px-4 py-3 text-sm">
            <RefreshCcw size={16} aria-hidden="true" />
            刷新页面
          </button>
          <Link to="/course" className="btn-primary px-4 py-3 text-sm">
            返回课程总览
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
