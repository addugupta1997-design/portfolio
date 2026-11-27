import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;

    const enable = () => {
      const on = fine.matches && !reduce.matches;
      root.classList.toggle("has-cursor", on);
    };

    enable();
    fine.addEventListener("change", enable);
    reduce.addEventListener("change", enable);

    const move = (event: PointerEvent) => {
      if (!dot.current || !root.classList.contains("has-cursor")) return;
      dot.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      root.classList.remove("has-cursor");
      fine.removeEventListener("change", enable);
      reduce.removeEventListener("change", enable);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <div ref={dot} className="cursor-dot" aria-hidden="true" />;
}
