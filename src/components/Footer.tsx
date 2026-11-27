import { Link } from "@tanstack/react-router";
import { useReducedMotion } from "framer-motion";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "lab", label: "Lab" },
  { id: "contact", label: "Contact" },
] as const;

export function Footer() {
  const reduce = useReducedMotion();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-bg text-fg">
      <div className="flex flex-col gap-8 px-5 py-10 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <div>
          <p className="text-lg font-medium tracking-tight">AG.</p>
          <p className="mt-2 max-w-sm text-sm text-muted">Designed and developed by Aditya Gupta.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          {links.map((link) => (
            <Link key={link.id} to="/" hash={link.id} className="text-label uppercase text-muted hover:text-fg">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            className="text-label uppercase text-muted hover:text-fg"
            href="https://github.com/addugupta1997-design"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a className="text-label uppercase text-muted hover:text-fg" href="mailto:addugupta1997@gmail.com">
            Email
          </a>
          <button
            type="button"
            className="text-label uppercase text-fg"
            onClick={() =>
              document.getElementById("home")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
            }
          >
            Back to top
          </button>
        </div>
      </div>
      <div className="border-t border-line px-5 py-4 text-label text-muted uppercase sm:px-8 lg:px-12">
        © {year} Aditya Gupta
      </div>
    </footer>
  );
}
