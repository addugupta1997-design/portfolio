import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CustomCursor } from "@/components/CustomCursor";
import { Button } from "@/components/ui/button";

const links = [
  { label: "Home", hash: "home" },
  { label: "About", hash: "about" },
  { label: "Work", hash: "work" },
  { label: "Lab", hash: "lab" },
  { label: "Contact", hash: "contact" },
] as const;

type GalaxyDust = { radius: number; angle: number; size: number; alpha: number; silver: boolean };

function Galaxy({ reduce }: { reduce: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let radius = 0;
    let frame = 0;
    let last = performance.now();
    let rotation = 0;
    let dust: GalaxyDust[] = [];

    const seed = () => {
      const count = width < 420 ? 420 : 900;
      const arms = 3;
      dust = Array.from({ length: count }, () => {
        const r = 0.08 + Math.pow(Math.random(), 0.8) * 0.92;
        const arm = Math.floor(Math.random() * arms);
        const scatter = (Math.random() - 0.5) * (0.16 + r * 0.3);
        return {
          radius: r,
          angle: arm * ((Math.PI * 2) / arms) + r * 5.4 + scatter,
          size: 0.4 + Math.random() * 1.3,
          alpha: (1 - r * 0.7) * (0.18 + Math.random() * 0.55),
          silver: r < 0.32 && Math.random() > 0.93,
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      radius = Math.min(width, height) * 0.46;
      seed();
      if (reduce) draw(0);
    };

    const draw = (_dt: number) => {
      context.clearRect(0, 0, width, height);
      context.save();
      context.translate(width / 2, height / 2);
      context.rotate(rotation);
      context.scale(1, 0.62);

      const halo = context.createRadialGradient(0, 0, 0, 0, 0, radius);
      halo.addColorStop(0, "rgba(245,245,245,0.22)");
      halo.addColorStop(0.22, "rgba(213,213,213,0.08)");
      halo.addColorStop(0.7, "rgba(213,213,213,0.03)");
      halo.addColorStop(1, "rgba(8,8,8,0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.fill();

      for (const grain of dust) {
        const x = Math.cos(grain.angle) * grain.radius * radius;
        const y = Math.sin(grain.angle) * grain.radius * radius;
        context.fillStyle = grain.silver
          ? `rgba(213,213,213,${grain.alpha * 0.7})`
          : `rgba(245,245,245,${grain.alpha})`;
        context.beginPath();
        context.arc(x, y, grain.size, 0, Math.PI * 2);
        context.fill();
      }

      const core = context.createRadialGradient(0, 0, 0, 0, 0, radius * 0.2);
      core.addColorStop(0, "rgba(255,255,255,0.95)");
      core.addColorStop(0.35, "rgba(245,245,245,0.5)");
      core.addColorStop(1, "rgba(245,245,245,0)");
      context.fillStyle = core;
      context.beginPath();
      context.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
      context.fill();
      context.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      rotation += dt * 0.035;
      draw(dt);
      frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!reduce && frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduce) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} className="nf-galaxy-canvas" aria-hidden="true" />;
}

const asteroidShapes = [
  "M18 34 34 12l32 6 18 24-10 30-30 16-30-10L8 58Z",
  "M14 42 30 16l28-4 26 20 2 30-22 22-34 2-16-22Z",
  "M20 26 44 10l34 12 8 30-18 28-32 6-20-24 4-36Z",
];

function Asteroid({ variant, className }: { variant: number; className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d={asteroidShapes[variant % asteroidShapes.length]}
        fill="var(--color-steel)"
        stroke="var(--color-line)"
        strokeWidth="2"
      />
      <path d="M32 18 38 48l26 18M38 48 14 58" fill="none" stroke="var(--color-line)" strokeWidth="2" />
    </svg>
  );
}

function Satellite({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden="true">
      <g stroke="var(--color-line)" strokeWidth="1.5">
        <rect x="46" y="26" width="28" height="28" rx="4" fill="var(--color-metal)" />
        <rect x="10" y="30" width="28" height="20" fill="var(--color-steel)" />
        <rect x="82" y="30" width="28" height="20" fill="var(--color-steel)" />
        <path d="M38 40h8m28 0h8M60 26V12m0 42v12" fill="none" />
        <path d="M56 12h8M54 70h12" fill="none" />
        <circle cx="60" cy="40" r="5" fill="var(--color-bg)" />
      </g>
      <circle cx="105" cy="40" r="2" fill="#d5d5d5" opacity="0.8" />
    </svg>
  );
}

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  phase: number;
  twinkle: number;
  drift: number;
};

type Shooter = { x: number; y: number; life: number; speed: number };

function StarField({ reduce }: { reduce: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shooters: Shooter[] = [];
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    let nextShooter = 3 + Math.random() * 4;

    const makeStar = (): Star => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.7,
      size: 0.4 + Math.random() * 1.2,
      alpha: 0.18 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.4 + Math.random() * 1.4,
      drift: 4 + Math.random() * 12,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 700 ? 70 : 160;
      stars = Array.from({ length: count }, makeStar);
      if (reduce) draw(0);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const draw = (dt: number) => {
      context.clearRect(0, 0, width, height);
      elapsed += dt;
      const centerX = width * 0.72;
      const centerY = height * 0.48;

      for (const star of stars) {
        star.x -= star.drift * dt * star.z;
        star.y += star.drift * 0.18 * dt * star.z;
        const dx = centerX - star.x;
        const dy = centerY - star.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < width * 0.34 && distance > 40) {
          const pull = Math.min(0.5, 26 / distance) * dt;
          star.x += (dx / distance) * pull - (dy / distance) * pull * 0.5;
          star.y += (dy / distance) * pull + (dx / distance) * pull * 0.5;
        }
        if (star.x < -2 || star.x > width + 2 || star.y < -2 || star.y > height + 2 || distance < 24) {
          Object.assign(star, makeStar(), { x: width + Math.random() * 40 });
        }

        const flicker = 0.7 + Math.sin(elapsed * star.twinkle + star.phase) * 0.3;
        const parallax = pointer.current.x * star.z * 6;
        const x = star.x + parallax;
        const y = star.y + pointer.current.y * star.z * 4;
        context.fillStyle = star.z > 0.9 ? `rgba(213,213,213,${star.alpha * flicker * 0.8})` : `rgba(245,245,245,${star.alpha * flicker})`;
        context.beginPath();
        context.arc(x, y, star.size * star.z, 0, Math.PI * 2);
        context.fill();
      }

      if (elapsed > nextShooter) {
        shooters.push({ x: width * (0.35 + Math.random() * 0.4), y: Math.random() * height * 0.5, life: 1, speed: 240 + Math.random() * 160 });
        nextShooter = elapsed + 4 + Math.random() * 6;
      }
      shooters = shooters.filter((shooter) => shooter.life > 0);
      for (const shooter of shooters) {
        shooter.x += shooter.speed * dt;
        shooter.y += shooter.speed * 0.42 * dt;
        shooter.life -= dt * 0.55;
        const tail = 70 * shooter.life;
        const gradient = context.createLinearGradient(shooter.x, shooter.y, shooter.x - tail, shooter.y - tail * 0.42);
        gradient.addColorStop(0, `rgba(245,245,245,${Math.max(0, shooter.life)})`);
        gradient.addColorStop(1, "rgba(245,245,245,0)");
        context.strokeStyle = gradient;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(shooter.x, shooter.y);
        context.lineTo(shooter.x - tail, shooter.y - tail * 0.42);
        context.stroke();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!reduce && frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduce) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  return <canvas ref={canvasRef} className="nf-stars" aria-hidden="true" />;
}

export function NotFoundPage() {
  const space = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    const onPointer = (event: PointerEvent) => {
      if (frame !== 0) return;
      frame = requestAnimationFrame(() => {
        const element = space.current;
        if (element) {
          element.style.setProperty("--px", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
          element.style.setProperty("--py", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
        }
        frame = 0;
      });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [reduce]);

  const goTo = (id: string) => (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate({ to: "/", hash: id, resetScroll: false });
    let attempts = 0;
    const seek = () => {
      const target = document.getElementById(id);
      if (!target) {
        if (attempts++ < 120) window.setTimeout(seek, 16);
        return;
      }
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      window.setTimeout(() => {
        if (target.getBoundingClientRect().top > window.innerHeight / 2) {
          target.scrollIntoView({ behavior: "instant", block: "start" });
        }
      }, 350);
    };
    window.setTimeout(seek, 0);
  };

  return (
    <div className="nf-page bg-bg text-fg">
      <CustomCursor />
      <header className="nf-header flex h-16 items-center justify-between border-b border-line px-5 sm:px-8 lg:px-12">
        <a
          href="/#home"
          onClick={goTo("home")}
          className="text-lg font-medium tracking-tight"
          aria-label="Aditya Gupta, home"
        >
          AG.
        </a>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Primary">
          {links.map((link) => (
            <a
              key={link.hash}
              href={`/#${link.hash}`}
              onClick={goTo(link.hash)}
              className="inline-flex min-h-11 items-center border-b border-transparent px-3 uppercase text-current/55 transition-colors duration-200 hover:border-current hover:text-current"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="nf-main relative flex items-center overflow-hidden px-5 py-20 sm:px-8 lg:px-12">
        <div ref={space} className="nf-space" aria-hidden="true">
          <div className="nf-nebula nf-nebula-a nf-parallax-far" />
          <div className="nf-nebula nf-nebula-b nf-parallax-far" />
          <StarField reduce={reduce} />
          <div className="nf-galaxy-wrap nf-parallax-mid">
            <Galaxy reduce={reduce} />
          </div>
          <div className="nf-objects nf-parallax-near">
            <Asteroid variant={0} className="nf-rock nf-rock-a" />
            <Asteroid variant={1} className="nf-rock nf-rock-b" />
            <Asteroid variant={2} className="nf-rock nf-rock-c" />
            <Satellite className="nf-satellite" />
          </div>
        </div>

        <div className="nf-copy relative z-10 w-full max-w-2xl">
          <p className="text-label uppercase text-muted">404 / page not found</p>
          <div className="nf-404 mt-8 font-mono leading-none font-medium tracking-tight">404</div>
          <h1 className="text-section mt-8">Oops! You&apos;re lost in space.</h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted md:text-lg">
            The page you&apos;re looking for might have drifted beyond our orbit. Let&apos;s get you back on track.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild tone="solid">
              <a href="/#home" onClick={goTo("home")}>
                Back to home
              </a>
            </Button>
            <Button asChild tone="quiet">
              <a href="/#work" onClick={goTo("work")}>
                Explore more
              </a>
            </Button>
          </div>
          <a
            href="/#contact"
            onClick={goTo("contact")}
            className="mt-16 inline-flex min-h-11 items-center border-l border-line pl-4 text-label uppercase text-muted hover:text-fg"
          >
            Still lost? Contact us →
          </a>
        </div>
      </main>
    </div>
  );
}
