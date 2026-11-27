import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionEyebrow({ children, className }: { children: ReactNode; className?: string }) {
  const eyebrow = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = eyebrow.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.classList.add("eyebrow-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) element.classList.add("is-visible");
      },
      { threshold: 0.15 },
    );
    observer.observe(element);

    let frame = 0;
    const update = () => {
      const drift = (-element.getBoundingClientRect().top / window.innerHeight) * 6;
      element.style.setProperty("--eyebrow-drift", `${Math.max(-6, Math.min(6, drift)).toFixed(1)}px`);
      frame = 0;
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <p ref={eyebrow} className={cn("section-eyebrow text-label uppercase", className)}>
      {children}
    </p>
  );
}
