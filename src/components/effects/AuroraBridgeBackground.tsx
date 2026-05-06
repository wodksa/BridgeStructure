import { useEffect, useRef } from "react";
import { useGpuSupport } from "./useGpuSupport";

type AuroraBridgeBackgroundProps = {
  className?: string;
};

export default function AuroraBridgeBackground({ className = "" }: AuroraBridgeBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { enableVisualEffects } = useGpuSupport();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });

    if (!canvas || !context || !enableVisualEffects) {
      return undefined;
    }

    let frame = 0;
    let animationId = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(canvas.clientWidth * ratio);
      canvas.height = Math.floor(canvas.clientHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const drawBridge = (width: number, height: number) => {
      const deckY = height * 0.68;
      context.save();
      context.strokeStyle = "rgba(235, 210, 142, 0.42)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(width * 0.12, deckY);
      context.lineTo(width * 0.88, deckY);
      context.stroke();

      context.strokeStyle = "rgba(103, 216, 208, 0.34)";
      context.lineWidth = 3;
      context.beginPath();
      context.moveTo(width * 0.18, deckY + 88);
      context.quadraticCurveTo(width * 0.5, deckY - 128, width * 0.82, deckY + 88);
      context.stroke();

      for (let index = 0; index < 5; index += 1) {
        const x = width * (0.26 + index * 0.12);
        context.beginPath();
        context.moveTo(x, deckY);
        context.lineTo(x, deckY + 42);
        context.stroke();
      }
      context.restore();
    };

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      context.clearRect(0, 0, width, height);

      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(103, 216, 208, 0.20)");
      gradient.addColorStop(0.42, "rgba(47, 111, 115, 0.04)");
      gradient.addColorStop(1, "rgba(200, 164, 93, 0.16)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      for (let band = 0; band < 4; band += 1) {
        context.beginPath();
        const y = height * (0.22 + band * 0.12);
        for (let x = -40; x <= width + 40; x += 22) {
          const wave = Math.sin(x * 0.012 + frame * 0.018 + band) * (18 + band * 5);
          if (x === -40) {
            context.moveTo(x, y + wave);
          } else {
            context.lineTo(x, y + wave);
          }
        }
        context.strokeStyle = band % 2 === 0 ? "rgba(103, 216, 208, 0.18)" : "rgba(233, 208, 142, 0.15)";
        context.lineWidth = 2;
        context.stroke();
      }

      drawBridge(width, height);
      frame += 1;
      animationId = window.requestAnimationFrame(render);
    };

    resize();
    render();
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [enableVisualEffects]);

  return (
    <div className={`aurora-bridge-background ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="aurora-bridge-static" />
    </div>
  );
}
