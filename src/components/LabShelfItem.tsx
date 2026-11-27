import { useEffect, useId, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShaderPreviewMini } from "@/components/ShaderPreviewMini";
import type { Experiment } from "@/data/experiments";
import { cn } from "@/lib/utils";

const motifClass = {
  a: "motif-a",
  b: "motif-b",
  c: "motif-c",
  d: "motif-d",
  e: "motif-e",
  f: "motif-f",
} as const;

export function LabShelfItem({ experiment }: { experiment: Experiment }) {
  const published = experiment.status === "published";
  const [expanded, setExpanded] = useState(false);
  const [interested, setInterested] = useState(false);
  const noteId = useId();
  const storageKey = `lab-interest:${experiment.id}`;

  useEffect(() => {
    try {
      setInterested(window.localStorage.getItem(storageKey) === "1");
    } catch {
      setInterested(false);
    }
  }, [storageKey]);

  const toggleInterest = () => {
    setInterested((value) => {
      const next = !value;
      try {
        window.localStorage.setItem(storageKey, next ? "1" : "0");
      } catch {
        // A blocked localStorage still keeps the in-memory toggle working.
      }
      return next;
    });
  };

  return (
    <li
      className={cn("lab-shelf reveal border border-ink/15 bg-paper", !published && "lab-shelf-forthcoming")}
      data-expanded={expanded}
    >
      {published ? (
        <div className="flex min-h-36 items-center justify-center border-b border-ink/15 bg-bg p-3">
          <ShaderPreviewMini />
        </div>
      ) : (
        <div
          className={cn("lab-blueprint relative h-36", motifClass[experiment.motif])}
          aria-hidden="true"
          onClick={() => setExpanded(true)}
        >
          <span className="lab-cross lab-cross-tl">+</span>
          <span className="lab-cross lab-cross-tr">+</span>
          <span className="lab-cross lab-cross-bl">+</span>
          <span className="lab-cross lab-cross-br">+</span>
        </div>
      )}
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs text-ink/50">{experiment.number}</p>
          <p className="text-label text-ink/50 uppercase">
            {published ? "Published" : "Forthcoming"}
          </p>
        </div>
        <h3 className="mt-4 text-2xl font-medium tracking-tight">{experiment.title}</h3>
        <p className="mt-1 text-label uppercase text-ink/55">{experiment.category}</p>
        <p className="mt-4 text-sm leading-relaxed text-ink/75">{experiment.summary}</p>
        {experiment.technologies.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {experiment.technologies.map((tech) => (
              <li key={tech} className="border border-ink/15 px-2 py-1 text-label uppercase text-ink/60">
                {tech}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-label uppercase text-ink/40">Tools not chosen yet</p>
        )}
        <div className="mt-5 flex gap-4">
          {experiment.demoPath ? (
            <Link to="/lab/shaders" className="text-label uppercase hover:text-ink">
              Open study
            </Link>
          ) : null}
          {experiment.sourceUrl ? (
            <a className="text-label uppercase" href={experiment.sourceUrl} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          ) : null}
        </div>
        {!published ? (
          <div className="mt-5 border-t border-ink/15 pt-3">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={noteId}
              onClick={() => setExpanded((value) => !value)}
              className="spec-trigger min-h-11 text-label uppercase"
            >
              {expanded ? "Spec / note −" : "Spec / note +"}
            </button>
            <div id={noteId} hidden={!expanded} className="mt-1 overflow-hidden">
              <p className="spec-note text-sm leading-relaxed">{experiment.specNote ?? experiment.summary}</p>
              <button
                type="button"
                aria-pressed={interested}
                aria-label={`Signal interest in ${experiment.title}`}
                onClick={toggleInterest}
                className={cn(
                  "spec-interest mt-4 min-h-11 border px-4 text-label uppercase transition-colors",
                  interested ? "border-ink bg-ink" : "border-ink/25 hover:border-ink",
                )}
              >
                {interested ? "Noted ✓" : "+1"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </li>
  );
}
