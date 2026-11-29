import { useEffect, useRef, useState } from "react";
import { ContactSpace } from "@/components/ContactSpace";
import { HeroVisual } from "@/components/HeroVisual";
import { Magnetic } from "@/components/Magnetic";
import { ScrollProgress } from "@/components/ScrollProgress";
import { Button } from "@/components/ui/button";

function signed(value: number) {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}`;
}

export function Hero() {
  const [wireframe, setWireframe] = useState(false);
  const [reduce, setReduce] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const readout = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Parallax for the ambient glow layer (--px/--py), rAF-throttled.
  useEffect(() => {
    if (reduce) return;
    const element = hero.current;
    if (!element) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        element.style.setProperty("--px", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        element.style.setProperty("--py", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
        frame = 0;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [reduce]);

  useEffect(() => {
    const section = hero.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const paint = () => {
      if (readout.current) {
        readout.current.textContent = `X ${signed(pointer.current.x * 6)}° · Y ${signed(pointer.current.y * 6)}°`;
      }
      frame = requestAnimationFrame(paint);
    };
    const onMove = (event: PointerEvent) => {
      if (event.buttons !== 0) return;
      const rect = section.getBoundingClientRect();
      pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onEnter = () => {
      if (readout.current) readout.current.style.opacity = "1";
      if (frame === 0) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
      if (readout.current) {
        readout.current.style.opacity = "0";
        readout.current.textContent = "X +0.0° · Y +0.0°";
      }
      if (frame !== 0) cancelAnimationFrame(frame);
      frame = 0;
    };
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerenter", onEnter);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerenter", onEnter);
      section.removeEventListener("pointerleave", onLeave);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={hero}
      id="home"
      className="relative flex min-h-svh flex-col overflow-hidden bg-bg px-5 pt-24 pb-6 sm:px-8 lg:px-12"
    >
      <ContactSpace reduce={reduce} intense />
      <div className="contact-glow" aria-hidden="true" />
      <p className="relative z-10 text-label text-muted uppercase">Independent developer / Creative technologist</p>
      <div className="relative z-10 mt-8 grid flex-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-7">
          <h1 className="text-display uppercase">
            <span className="block">Designing.</span>
            <span className="block">Developing.</span>
            <span className="block">Experimenting.</span>
          </h1>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            I'm Aditya Gupta — a frontend developer exploring the intersection of technology, design and
            creative experimentation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <Button asChild tone="solid">
                <a href="#work">Explore my work</a>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button asChild tone="quiet">
                <a href="#contact">Let's connect</a>
              </Button>
            </Magnetic>
          </div>
        </div>
        <div className="lg:col-span-5">
          <HeroVisual wireframe={wireframe} pointer={pointer} />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1 lg:flex-nowrap">
            <p className="text-center whitespace-nowrap text-label text-muted uppercase">
              Study — metal form [{wireframe ? "wireframe" : "solid"}]
            </p>
            <button
              type="button"
              aria-pressed={wireframe}
              aria-label={wireframe ? "Switch to solid metal" : "Switch to blueprint wireframe"}
              title={wireframe ? "Solid metal" : "Blueprint wireframe"}
              onClick={() => setWireframe((current) => !current)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-metal hover:text-fg"
            >
              <span
                className={
                  wireframe
                    ? "block h-2 w-2 rounded-full border border-current"
                    : "block h-2 w-2 rounded-full bg-current"
                }
              />
            </button>
            <span
              ref={readout}
              aria-hidden="true"
              className="ml-2 font-mono whitespace-nowrap text-label text-muted tabular-nums opacity-0 transition-opacity duration-200"
            >
              X +0.0° · Y +0.0°
            </span>
          </div>
        </div>
      </div>
      <div className="relative z-10 mt-8 flex items-center justify-between gap-4 border-t border-line pt-4 text-label text-muted uppercase">
        <span>AG.</span>
        <Magnetic>
          <a
            className="hover:text-fg"
            href="https://github.com/addugupta1997-design"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </Magnetic>
        <ScrollProgress />
      </div>
    </section>
  );
}
