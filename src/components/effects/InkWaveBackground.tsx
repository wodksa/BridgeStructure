type InkWaveBackgroundProps = {
  className?: string;
};

export default function InkWaveBackground({ className = "" }: InkWaveBackgroundProps) {
  return (
    <div className={`ink-wave-background ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
