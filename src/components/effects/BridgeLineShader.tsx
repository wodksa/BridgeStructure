type BridgeLineShaderProps = {
  className?: string;
};

export default function BridgeLineShader({ className = "" }: BridgeLineShaderProps) {
  return (
    <svg className={`bridge-line-shader ${className}`} viewBox="0 0 900 260" aria-hidden="true">
      <defs>
        <linearGradient id="bridge-line-flow" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="rgba(103,216,208,0)" />
          <stop offset="48%" stopColor="rgba(103,216,208,0.78)" />
          <stop offset="100%" stopColor="rgba(233,208,142,0)" />
        </linearGradient>
      </defs>
      <path d="M80 206 C220 40, 680 40, 820 206" />
      <path d="M156 156 C224 84, 320 84, 388 156" />
      <path d="M512 156 C580 84, 676 84, 744 156" />
      <line x1="110" y1="132" x2="790" y2="132" />
    </svg>
  );
}
