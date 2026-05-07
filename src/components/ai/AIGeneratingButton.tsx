import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ComponentType, SVGProps } from "react";

type ButtonVariant = "primary" | "secondary" | "light" | "ghost";

type AIGeneratingButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  loading?: boolean;
  loadingLabel?: string;
  variant?: ButtonVariant;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  light: "btn-ai-light",
  ghost: "btn-ghost",
};

export default function AIGeneratingButton({
  icon: Icon,
  label,
  loading = false,
  loadingLabel = "正在生成",
  variant = "secondary",
  className = "",
  disabled,
  ...props
}: AIGeneratingButtonProps) {
  return (
    <button
      {...props}
      type={props.type ?? "button"}
      disabled={disabled || loading}
      className={[
        variantClasses[variant],
        "ai-generating-button disabled:opacity-70",
        loading ? "disabled:cursor-wait" : "disabled:cursor-not-allowed",
        loading ? "is-generating" : "",
        className,
      ].join(" ")}
    >
      {loading ? (
        <>
          <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
          <span>{loadingLabel}</span>
          <span className="ai-loading-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </>
      ) : (
        <>
          {Icon ? <Icon width={16} height={16} aria-hidden="true" /> : null}
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
