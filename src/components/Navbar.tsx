import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Magnetic } from "@/components/Magnetic";
import { cn } from "@/lib/utils";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "lab", label: "Lab" },
  { id: "contact", label: "Contact" },
] as const;

const lightSections = new Set(["about", "lab", "learning"]);

export function Navbar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const onHome = pathname === "/";
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!onHome) return;
    const ids = ["home", "about", "work", "lab", "toolkit", "learning", "contact"];
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0.05, 0.2, 0.5] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const light = onHome && lightSections.has(active) && scrolled;
  const sectionFromPath = pathname.startsWith("/work")
    ? "work"
    : pathname.startsWith("/lab")
      ? "lab"
      : "";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-colors duration-300",
        !scrolled && onHome && "border-b border-transparent bg-transparent text-fg",
        scrolled && !light && "border-b border-line bg-bg text-fg",
        light && "border-b border-ink/10 bg-paper text-ink",
        !onHome && "border-b border-ink/10 bg-paper text-ink",
      )}
    >
      <div className="flex h-16 items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link to="/" hash="home" className="text-lg font-medium tracking-tight" aria-label="Aditya Gupta, home">
          AG.
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((link) => {
            const current = sectionFromPath ? link.id === sectionFromPath : onHome && active === link.id;
            return (
              <Magnetic key={link.id}>
                <Link
                  to="/"
                  hash={link.id}
                  className={cn(
                    "inline-flex min-h-11 items-center border-b border-transparent px-3 text-label uppercase transition-colors duration-200",
                    current ? "border-current text-current" : "text-current/55 hover:text-current",
                  )}
                  aria-current={current ? "true" : undefined}
                >
                  {link.label}
                </Link>
              </Magnetic>
            );
          })}
        </nav>
        <button
          type="button"
          className="inline-flex min-h-11 items-center px-1 text-label uppercase md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            className={cn(
              "border-t px-5 py-4 md:hidden",
              light || !onHome ? "border-ink/10 bg-paper text-ink" : "border-line bg-bg text-fg",
            )}
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            {links.map((link) => (
              <Link
                key={link.id}
                to="/"
                hash={link.id}
                className="flex min-h-11 items-center text-2xl font-medium tracking-tight"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
