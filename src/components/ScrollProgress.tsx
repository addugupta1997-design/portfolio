import { useEffect, useState } from "react";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 0);
      frame = 0;
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      className="inline-flex items-center gap-3"
      role="progressbar"
      aria-label="Scroll progress"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="font-mono tabular-nums">Scroll — {String(progress).padStart(2, "0")}%</span>
      <span className="relative block h-px w-16 bg-line" aria-hidden="true">
        <span
          className="absolute inset-y-0 left-0 bg-fg transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </span>
    </div>
  );
}
