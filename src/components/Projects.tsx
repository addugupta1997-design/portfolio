import { SectionEyebrow } from "@/components/SectionEyebrow";
import { WorkCard } from "@/components/WorkCard";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <section id="work" className="bg-bg px-5 py-20 text-fg sm:px-8 lg:px-12 lg:py-28">
      <div className="reveal max-w-3xl">
        <SectionEyebrow className="text-muted">02 / Selected work</SectionEyebrow>
        <h2 className="text-section mt-6">Things I've brought to life.</h2>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted md:text-base">
          Three websites I designed and developed. Descriptions stay with what each live site actually says.
          No invented metrics.
        </p>
      </div>
      <div className="mt-6">
        {projects.map((project, index) => (
          <WorkCard key={project.slug} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
