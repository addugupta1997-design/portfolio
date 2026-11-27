import * as Dialog from "@radix-ui/react-dialog";
import type { Project } from "@/data/projects";

function DrawerSection({ title, body }: { title: string; body: string }) {
  return (
    <section className="mt-10 border-t border-line pt-6">
      <h3 className="text-label uppercase text-muted">{title}</h3>
      <p className="mt-4 text-sm leading-relaxed text-fg/80">{body}</p>
    </section>
  );
}

export function CaseStudyDrawer({ project }: { project: Project }) {
  const image = project.images[0];

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" className="text-label text-muted uppercase hover:text-fg">
          Case study
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="case-drawer-overlay" />
        <Dialog.Content
          aria-modal="true"
          className="case-drawer flex flex-col border-l border-line bg-bg text-fg focus:outline-none"
        >
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <p className="font-mono text-sm text-muted">N° {project.number}</p>
              <p className="mt-2 text-label uppercase text-muted">{project.category}</p>
            </div>
            <Dialog.Close
              aria-label="Close case study"
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-line text-xl text-muted transition-colors hover:border-metal hover:text-fg"
            >
              <span aria-hidden="true">×</span>
            </Dialog.Close>
          </header>

          <div className="flex-1 overflow-y-auto px-6 pt-8 pb-10">
            <Dialog.Title className="text-3xl font-medium tracking-tight">{project.title}</Dialog.Title>
            <Dialog.Description className="mt-4 text-sm leading-relaxed text-muted">
              {project.summary}
            </Dialog.Description>

            <figure className="mt-8">
              <img
                src={image.src}
                alt={image.alt}
                width={1440}
                height={900}
                className="w-full border border-line object-cover object-top"
              />
              <figcaption className="mt-3 text-label uppercase text-muted">{image.caption}</figcaption>
            </figure>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
              {project.technologies.map((tech) => (
                <li key={tech} className="border border-line px-3 py-2 text-label uppercase text-muted">
                  {tech}
                </li>
              ))}
            </ul>

            <DrawerSection title="Overview" body={project.overview} />
            <DrawerSection title="What was built" body={project.developmentApproach} />
            <DrawerSection title="Technical notes" body={project.techNote} />
          </div>

          <footer className="border-t border-line px-6 py-5">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block border border-fg px-5 py-4 text-center text-label uppercase transition-colors hover:bg-fg hover:text-bg"
            >
              View live project ↗
            </a>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
