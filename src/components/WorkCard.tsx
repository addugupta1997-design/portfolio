import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CaseStudyDrawer } from "@/components/CaseStudyDrawer";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

const MAX_TILT = 5;

function canTilt() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function WorkCard({ project, index }: { project: Project; index: number }) {
  const image = project.images[0];
  const reversed = index === 1;

  const frame = useRef<HTMLAnchorElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
    };
  }, []);

  const step = () => {
    current.current.x += (target.current.x - current.current.x) * 0.14;
    current.current.y += (target.current.y - current.current.y) * 0.14;
    frame.current?.style.setProperty("--tilt-x", `${(current.current.y * -MAX_TILT).toFixed(2)}deg`);
    frame.current?.style.setProperty("--tilt-y", `${(current.current.x * MAX_TILT).toFixed(2)}deg`);
    raf.current =
      Math.abs(target.current.x - current.current.x) > 0.001 ||
      Math.abs(target.current.y - current.current.y) > 0.001
        ? requestAnimationFrame(step)
        : null;
  };

  const scheduleTilt = () => {
    if (raf.current === null) raf.current = requestAnimationFrame(step);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!canTilt()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    target.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    target.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    event.currentTarget.style.setProperty("--sheen-x", `${((target.current.x + 1) * 50).toFixed(1)}%`);
    event.currentTarget.style.setProperty("--sheen-y", `${((target.current.y + 1) * 50).toFixed(1)}%`);
    scheduleTilt();
  };

  const onPointerEnter = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!project.previewVideo || event.pointerType !== "mouse") return;
    setPreviewPlaying(true);
    const element = video.current;
    if (element) {
      element.currentTime = 0;
      void element.play().catch(() => undefined);
    }
  };

  const onPointerLeave = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    target.current = { x: 0, y: 0 };
    event.currentTarget.style.setProperty("--sheen-x", "50%");
    event.currentTarget.style.setProperty("--sheen-y", "50%");
    scheduleTilt();
    if (!project.previewVideo) return;
    setPreviewPlaying(false);
    const element = video.current;
    if (element) {
      element.pause();
      element.currentTime = 0;
    }
  };

  return (
    <article className="grid items-stretch gap-6 border-t border-line py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
      <Link
        ref={frame}
        to="/work/$slug"
        params={{ slug: project.slug }}
        className={cn(
          "work-preview group relative block min-h-64 overflow-hidden bg-surface lg:col-span-7",
          reversed && "lg:col-start-6 lg:row-start-1",
        )}
        onPointerMove={onPointerMove}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <img
          src={image.src}
          alt={image.alt}
          width={1440}
          height={900}
          loading="lazy"
          decoding="async"
          className={cn(
            "work-preview-media absolute inset-0 h-full w-full object-cover object-top",
            previewPlaying && "opacity-0",
          )}
        />
        {project.previewVideo ? (
          <video
            ref={video}
            src={project.previewVideo}
            poster={project.previewPoster}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className={cn(
              "work-preview-media absolute inset-0 h-full w-full object-cover object-top opacity-0",
              previewPlaying && "opacity-100",
            )}
          />
        ) : null}
        <span className="work-preview-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
        <span className="work-preview-label pointer-events-none absolute bottom-4 left-4 z-10 text-label uppercase">
          View study
        </span>
      </Link>
      <div
        className={cn(
          "flex flex-col justify-between gap-8 lg:col-span-5",
          reversed && "lg:col-start-1 lg:row-start-1",
        )}
      >
        <div>
          <p className="font-mono text-sm text-muted">N° {project.number}</p>
          <h3 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
            <Link to="/work/$slug" params={{ slug: project.slug }} className="hover:text-metal">
              {project.title}
            </Link>
          </h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted md:text-base">{project.summary}</p>
        </div>
        <div>
          <p className="text-label text-muted uppercase">{project.category}</p>
          <p className="mt-3 text-sm text-fg">{project.contribution}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <li key={tech} className="border border-line px-2 py-1 text-label text-muted uppercase">
                {tech}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            <a
              className="text-label text-fg uppercase hover:text-metal"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View live project ↗
            </a>
            <CaseStudyDrawer project={project} />
          </div>
        </div>
      </div>
    </article>
  );
}
