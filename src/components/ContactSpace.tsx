import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  silver: boolean;
  phase: number;
  twinkle: number;
  drift: number;
};

type Shooter = { x: number; y: number; life: number; speed: number };

type Rock = {
  fx: number;
  fy: number;
  size: number;
  depth: number;
  phase: number;
  spin: number;
  angle: number;
  shape: number[];
};

// Low-poly radius rings — sparse, periphery only.
const ROCK_SHAPES = [
  [1, 0.7, 0.92, 0.6, 0.85, 0.68],
  [0.9, 1, 0.66, 0.95, 0.7, 0.82, 0.6],
  [1, 0.76, 0.88, 0.58, 0.94, 0.66],
];

const ROCK_SPOTS = [
  { fx: 0.9, fy: 0.14, size: 16, depth: 1.6 },
  { fx: 0.07, fy: 0.86, size: 12, depth: 1.3 },
  { fx: 0.46, fy: 0.93, size: 9, depth: 1.1 },
];

/**
 * Ambient space layer — drifting stars, shooting stars and faint peripheral
 * rocks. Pure canvas 2D; the radial glow lives in the hosting section.
 * `intense` is used by the Hero for a noticeably busier comet field.
 */
export function ContactSpace({ reduce, intense = false }: { reduce: boolean; intense?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let rocks: Rock[] = [];
    let shooters: Shooter[] = [];
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    let nextShooter = intense ? 0.3 + Math.random() * 0.8 : 1.2 + Math.random() * 2;

    const makeStar = (): Star => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.7,
      size: 0.4 + Math.random() * 1.1,
      alpha: 0.1 + Math.random() * 0.38,
      silver: Math.random() > 0.7,
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.4 + Math.random() * 1.2,
      drift: 1.5 + Math.random() * 4,
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: width < 700 ? (intense ? 110 : 70) : intense ? 240 : 150 }, makeStar);
      rocks = ROCK_SPOTS.map((spot, index) => ({
        ...spot,
        phase: index * 2.1,
        spin: (index % 2 === 0 ? 1 : -1) * (0.05 + index * 0.03),
        angle: index * 1.7,
        shape: ROCK_SHAPES[index % ROCK_SHAPES.length],
      }));
      if (reduce) draw(0);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const draw = (dt: number) => {
      context.clearRect(0, 0, width, height);
      elapsed += dt;
      const px = reduce ? 0 : pointer.current.x;
      const py = reduce ? 0 : pointer.current.y;

      // Far layers drift slowly; parallax scales with depth (z).
      for (const star of stars) {
        if (!reduce) {
          star.x -= star.drift * dt * star.z;
          star.y += star.drift * 0.15 * dt * star.z;
          if (star.x < -4) star.x = width + 4;
          if (star.y > height + 4) star.y = -4;
        }
        const flicker = reduce ? 1 : 0.75 + Math.sin(elapsed * star.twinkle + star.phase) * 0.25;
        const x = star.x + px * star.z * 5;
        const y = star.y + py * star.z * 3.5;
        context.fillStyle = star.silver
          ? `rgba(213,213,213,${star.alpha * flicker})`
          : `rgba(245,245,245,${star.alpha * flicker})`;
        context.beginPath();
        context.arc(x, y, star.size, 0, Math.PI * 2);
        context.fill();
      }

      // Occasional gentle streaks across the deep background.
      if (!reduce) {
        if (elapsed > nextShooter) {
          shooters.push({
            x: width * (intense ? 0.05 + Math.random() * 0.85 : 0.15 + Math.random() * 0.7),
            y: Math.random() * height * (intense ? 0.75 : 0.55),
            life: 1,
            speed: (intense ? 280 : 200) + Math.random() * (intense ? 220 : 160),
          });
          nextShooter = elapsed + (intense ? 0.45 + Math.random() * 0.85 : 2 + Math.random() * 3);
        }
        shooters = shooters.filter((shooter) => shooter.life > 0);
        for (const shooter of shooters) {
          shooter.x += shooter.speed * dt;
          shooter.y += shooter.speed * 0.4 * dt;
          shooter.life -= dt * (intense ? 0.28 : 0.45);
          const tail = (intense ? 110 : 64) * shooter.life;
          const gradient = context.createLinearGradient(
            shooter.x,
            shooter.y,
            shooter.x - tail,
            shooter.y - tail * 0.4,
          );
          gradient.addColorStop(0, `rgba(245,245,245,${Math.max(0, shooter.life * (intense ? 0.95 : 0.7))})`);
          gradient.addColorStop(1, "rgba(245,245,245,0)");
          context.strokeStyle = gradient;
          context.lineWidth = intense ? 1.5 : 1;
          context.beginPath();
          context.moveTo(shooter.x, shooter.y);
          context.lineTo(shooter.x - tail, shooter.y - tail * 0.4);
          context.stroke();
        }
      }

      // Peripheral debris — low contrast so the black hole stays focal.
      for (const rock of rocks) {
        if (!reduce) rock.angle += rock.spin * dt;
        const x = rock.fx * width + px * rock.depth * 12;
        const y =
          rock.fy * height +
          py * rock.depth * 8 +
          (reduce ? 0 : Math.sin(elapsed * 0.25 + rock.phase) * 4);
        context.save();
        context.translate(x, y);
        context.rotate(rock.angle);
        context.beginPath();
        rock.shape.forEach((radius, index) => {
          const angle = (index / rock.shape.length) * Math.PI * 2;
          const vx = Math.cos(angle) * radius * rock.size;
          const vy = Math.sin(angle) * radius * rock.size;
          if (index === 0) context.moveTo(vx, vy);
          else context.lineTo(vx, vy);
        });
        context.closePath();
        context.fillStyle = "rgba(163,163,163,0.05)";
        context.fill();
        context.strokeStyle = "rgba(213,213,213,0.16)";
        context.lineWidth = 1;
        context.stroke();
        context.restore();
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
  }, [reduce, intense]);

  return <canvas ref={canvasRef} className="contact-space-canvas" aria-hidden="true" />;
}
