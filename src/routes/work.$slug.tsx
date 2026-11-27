import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { Button } from "@/components/ui/button";
import { getNeighbors, getProject, projects } from "@/data/projects";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { project, ...getNeighbors(params.slug) };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.project.title} — Aditya Gupta` },
          { name: "description", content: loaderData.project.summary },
        ]
      : [],
  }),
  component: CaseStudy,
  notFoundComponent: MissingStudy,
});

function CaseStudy() {
  const { project, prev, next } = Route.useLoaderData();

  return (
    <SiteShell>
      <article className="bg-paper px-5 pt-28 pb-20 text-ink sm:px-8 lg:px-12 lg:pt-32">
        <p className="text-label uppercase text-ink/55">
          <Link to="/" hash="work" className="hover:text-ink">
            Selected work
          </Link>
          <span> / N° {project.number}</span>
        </p>
        <p className="mt-8 text-label uppercase text-ink/55">{project.category}</p>
        <h1 className="text-section mt-4 max-w-4xl">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink/75 md:text-lg">{project.summary}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild tone="ink">
            <a href={project.url} target="_blank" rel="noreferrer">
              View live project ↗
            </a>
          </Button>
          <Button asChild tone="inkQuiet">
            <Link to="/" hash="work">
              All work
            </Link>
          </Button>
        </div>

        <figure className="mt-12">
          <img
            src={project.images[0].src}
            alt={project.images[0].alt}
            width={1440}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="w-full border border-ink/10 object-cover object-top"
          />
          <figcaption className="mt-3 text-label uppercase text-ink/50">{project.images[0].caption}</figcaption>
        </figure>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <Section title="Overview" body={project.overview} />
          <Section title="Objective" body={project.objective} />
          <Section title="Design approach" body={project.designApproach} />
          <Section title="Development approach" body={project.developmentApproach} />
        </div>

        <figure className="mt-16">
          <img
            src={project.images[1].src}
            alt={project.images[1].alt}
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
            className="w-full border border-ink/10 object-cover object-top"
          />
          <figcaption className="mt-3 text-label uppercase text-ink/50">{project.images[1].caption}</figcaption>
        </figure>

        <div className="mt-16 grid gap-12 border-t border-ink/10 pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-label uppercase text-ink/55">My contribution</h2>
            <p className="mt-4 text-2xl font-medium tracking-tight">{project.contribution}</p>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">
              Personal work on the public website. This page does not describe a team, a testimonial, or a
              business result.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <h2 className="text-label uppercase text-ink/55">Challenges and learnings</h2>
            <p className="mt-4 text-base leading-relaxed text-ink/75">{project.challenges}</p>
            <h2 className="mt-10 text-label uppercase text-ink/55">Technology, once checked</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li key={tech} className="border border-ink/15 px-3 py-2 text-label uppercase">
                  {tech}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-ink/60">{project.techNote}</p>
          </div>
        </div>

        <nav className="mt-16 grid gap-4 border-t border-ink/10 pt-8 sm:grid-cols-2" aria-label="Other studies">
          {prev ? (
            <Link to="/work/$slug" params={{ slug: prev.slug }} className="block border border-ink/10 p-5 hover:border-ink">
              <span className="text-label uppercase text-ink/50">Previous</span>
              <span className="mt-2 block text-xl font-medium">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to="/work/$slug"
              params={{ slug: next.slug }}
              className="block border border-ink/10 p-5 text-left hover:border-ink sm:text-right"
            >
              <span className="text-label uppercase text-ink/50">Next</span>
              <span className="mt-2 block text-xl font-medium">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>
    </SiteShell>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <h2 className="text-label uppercase text-ink/55">{title}</h2>
      <p className="mt-4 text-base leading-relaxed text-ink/75">{body}</p>
    </section>
  );
}

function MissingStudy() {
  return (
    <SiteShell>
      <div className="bg-paper px-5 pt-32 pb-24 text-ink sm:px-8">
        <p className="text-label uppercase text-ink/55">Work</p>
        <h1 className="text-section mt-4">That study is not on this site.</h1>
        <ul className="mt-8 space-y-3">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link to="/work/$slug" params={{ slug: project.slug }} className="text-xl hover:underline">
                {project.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}
