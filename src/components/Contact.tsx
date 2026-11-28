import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BlackHoleFallback } from "@/components/ContactBlackHole";
import { ContactSpace } from "@/components/ContactSpace";
import { Magnetic } from "@/components/Magnetic";
import { SectionEyebrow } from "@/components/SectionEyebrow";
import { Button } from "@/components/ui/button";

const ContactBlackHole = lazy(() => import("@/components/ContactBlackHole"));

const EMAIL = "addugupta1997@gmail.com";

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Contact() {
  const [interactive, setInteractive] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [copied, setCopied] = useState(false);
  const section = useRef<HTMLElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const copyEmail = async () => {
    let success = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      success = true;
    } catch {
      const field = document.createElement("textarea");
      field.value = EMAIL;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        success = document.execCommand("copy");
      } catch {
        success = false;
      }
      field.remove();
    }
    if (!success) return;
    setCopied(true);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => {
      setCopied(false);
      copyTimer.current = null;
    }, 2200);
  };

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduce(query.matches);
      setInteractive(!query.matches && canUseWebGL());
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Mouse parallax for the ambient glow layer (--px/--py), rAF-throttled.
  useEffect(() => {
    if (reduce) return;
    const element = section.current;
    if (!element) return;
    let frame = 0;
    const onPointer = (event: PointerEvent) => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        element.style.setProperty("--px", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        element.style.setProperty("--py", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
        frame = 0;
      });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [reduce]);

  return (
    <section
      ref={section}
      id="contact"
      className="relative overflow-hidden bg-bg px-5 pt-20 pb-10 text-fg sm:px-8 lg:px-12 lg:pt-28 lg:pb-14"
    >
      {/* Ambient space layer — stars, streaks, peripheral debris (behind everything) */}
      <ContactSpace reduce={reduce} />
      <div className="reveal relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionEyebrow className="text-muted">05 / Contact</SectionEyebrow>
          <h2 className="text-section mt-6 max-w-4xl">
            Have an interesting idea?
            <span className="block">Let's make it real.</span>
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            I'm always interested in exploring new ideas, building interesting things and connecting with people
            who enjoy creating.
          </p>
          <p className="mt-10 text-label text-muted uppercase">Aditya Gupta</p>
          <div className="relative mt-3">
            <button
              type="button"
              aria-label="Copy email address"
              onClick={copyEmail}
              className="block max-w-full text-left text-2xl font-medium tracking-tight break-all text-fg transition-colors hover:text-metal hover:underline hover:underline-offset-4 focus-visible:text-metal sm:text-4xl"
            >
              {EMAIL}
            </button>
            {copied && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute bottom-full left-0 z-20 mb-1 border border-line bg-surface px-3 py-1 font-mono text-label uppercase tracking-[0.16em] text-fg"
              >
                Email copied
              </div>
            )}
          </div>
          <div className="mt-8 flex flex-wrap gap-3 font-mono">
            <Magnetic>
              <Button asChild tone="solid">
                <a href={`mailto:${EMAIL}`}>Email Aditya</a>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button asChild tone="quiet">
                <a href="https://github.com/addugupta1997-design" target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button asChild tone="quiet">
                <a
                  href="https://www.linkedin.com/in/aditya-gupta-695632411/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
              </Button>
            </Magnetic>
          </div>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
            Email opens in your mail app. There is no form on this page — a form that only pretends to send would
            be worse than none.
          </p>
        </div>

        <div className="relative z-0 lg:col-span-5 lg:mt-10">
          <div className="relative mx-auto aspect-square w-full max-w-sm lg:max-w-none">
            {/* Radial monochrome glow behind the black hole (parallax via --px/--py) */}
            <div className="contact-glow" aria-hidden="true" />
            {interactive ? (
              <Suspense fallback={<BlackHoleFallback />}>
                <ContactBlackHole />
              </Suspense>
            ) : (
              <BlackHoleFallback />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
