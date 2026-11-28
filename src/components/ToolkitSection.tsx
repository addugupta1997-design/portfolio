import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SectionEyebrow } from "@/components/SectionEyebrow";
import { toolkitGroups, totalTools, type ToolkitGroup } from "@/data/toolkit";
import { cn } from "@/lib/utils";

type Filter = "all" | ToolkitGroup["id"];

const MAX_TILT = 2.5;

function padded(value: number) {
  return String(value).padStart(2, "0");
}

export function ToolkitSection() {
  const [active, setActive] = useState<Filter>("all");
  const [swept, setSwept] = useState(false);
  const section = useRef<HTMLElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const visible = active === "all" ? toolkitGroups : toolkitGroups.filter((group) => group.id === active);

  // One entry streak only; the observer disconnects after the first intersection.
  useEffect(() => {
    const element = section.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSwept(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Drop the entry class once the one-shot streak ends so hover can replay it cleanly.
  useEffect(() => {
    if (!swept) return;
    const timer = window.setTimeout(() => setSwept(false), 1200);
    return () => window.clearTimeout(timer);
  }, [swept]);

  // Same restrained pointer follow as the hero sculpture — the whole deck, never individual plates.
  useEffect(() => {
    const element = section.current;
    if (
      !element ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;
    const step = () => {
      current.x += (target.x - current.x) * 0.12;
      current.y += (target.y - current.y) * 0.12;
      deck.current?.style.setProperty("--deck-x", `${(current.y * -MAX_TILT).toFixed(2)}deg`);
      deck.current?.style.setProperty("--deck-y", `${(current.x * MAX_TILT).toFixed(2)}deg`);
      frame =
        Math.abs(target.x - current.x) > 0.002 || Math.abs(target.y - current.y) > 0.002
          ? requestAnimationFrame(step)
          : 0;
    };
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(step);
    };
    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      schedule();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      schedule();
    };
    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave);
    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  const tabs: Array<{ id: Filter; label: string; count: number }> = [
    { id: "all", label: "All", count: totalTools },
    ...toolkitGroups.map((group) => ({
      id: group.id as Filter,
      label: group.label,
      count: group.items.length,
    })),
  ];

  return (
    <section ref={section} id="toolkit" className="bg-bg px-5 py-20 text-fg sm:px-8 lg:px-12 lg:py-28">
      <div className="reveal">
        <SectionEyebrow className="text-muted">04 / Toolkit</SectionEyebrow>
        <h2 className="text-section mt-6 max-w-3xl">Tools I use to bring ideas to life.</h2>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted md:text-base">
          A list, not a ranking. Nothing here is labeled expert. It should be easy to extend as the work grows.
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Tool groups">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls="toolkit-rows"
            className={cn(
              "tool-tab min-h-11 border px-4 text-label uppercase",
              active === tab.id ? "border-fg bg-surface text-fg" : "border-line text-muted",
            )}
            onClick={() => setActive(tab.id)}
          >
            {tab.label} <span className="font-mono">[{padded(tab.count)}]</span>
          </button>
        ))}
      </div>

      <div className="toolkit-perspective mt-10">
        <div ref={deck} id="toolkit-rows" className={cn("toolkit-deck", swept && "is-swept")}>
          {visible.map((group) => (
            <div key={`${active}-${group.id}`} className="toolkit-group mt-8 first:mt-0">
              <h3 className="text-label text-muted uppercase">{group.label}</h3>
              <div className="toolkit-plates mt-3">
                {group.items.map((item, index) => (
                  <article
                    key={item.name}
                    tabIndex={0}
                    className="tool-plate"
                    style={{ "--plate-index": index } as CSSProperties}
                  >
                    <div className="font-mono text-label uppercase text-muted">{padded(index + 1)}</div>
                    <h4 className="mt-8 text-2xl font-medium tracking-tight">{item.name}</h4>
                    <p className="tool-plate-note mt-3 text-sm leading-relaxed text-muted">{item.note}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
