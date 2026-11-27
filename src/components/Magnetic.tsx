import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const MAX_PULL = 5;

export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const wrapper = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  const step = () => {
    current.current.x += (target.current.x - current.current.x) * 0.18;
    current.current.y += (target.current.y - current.current.y) * 0.18;
    wrapper.current?.style.setProperty(
      "transform",
      `translate3d(${current.current.x.toFixed(2)}px, ${current.current.y.toFixed(2)}px, 0)`,
    );
    raf.current =
      Math.abs(target.current.x - current.current.x) > 0.05 ||
      Math.abs(target.current.y - current.current.y) > 0.05
        ? requestAnimationFrame(step)
        : null;
  };

  const schedule = () => {
    if (raf.current === null) raf.current = requestAnimationFrame(step);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    target.current.x = Math.max(-MAX_PULL, Math.min(MAX_PULL, ((event.clientX - rect.left) / rect.width - 0.5) * 10));
    target.current.y = Math.max(-MAX_PULL, Math.min(MAX_PULL, ((event.clientY - rect.top) / rect.height - 0.5) * 10));
    schedule();
  };

  const onPointerLeave = () => {
    target.current = { x: 0, y: 0 };
    schedule();
  };

  return (
    <span
      ref={wrapper}
      className={cn("inline-flex", className)}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </span>
  );
}
