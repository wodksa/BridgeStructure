import { useEffect, useMemo, useState } from "react";

function readVisualEffectsFlag() {
  return import.meta.env.VITE_ENABLE_VISUAL_EFFECTS !== "false";
}

export function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reducedMotion;
}

export function useGpuSupport() {
  const reducedMotion = usePrefersReducedMotion();

  return useMemo(() => {
    const canvas = document.createElement("canvas");
    const webgl = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    const webgpu = Boolean((navigator as Navigator & { gpu?: unknown }).gpu);

    return {
      webgl,
      webgpu,
      reducedMotion,
      enableVisualEffects: readVisualEffectsFlag() && !reducedMotion,
    };
  }, [reducedMotion]);
}

export function visualEffectsEnabled() {
  if (typeof window === "undefined") {
    return false;
  }

  return readVisualEffectsFlag() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
