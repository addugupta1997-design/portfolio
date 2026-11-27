import { LabShelfItem } from "@/components/LabShelfItem";
import { SectionEyebrow } from "@/components/SectionEyebrow";
import { experiments } from "@/data/experiments";

export function CreativeLab() {
  return (
    <section id="lab" className="lab-sheet text-ink">
      <div className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="reveal flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionEyebrow className="text-ink/55">03 / Creative lab</SectionEyebrow>
            <h2 className="text-section mt-6 max-w-3xl">Beyond interfaces.</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink/70 md:text-base">
            A shelf for studies that are not client websites. One shader study is live. The other five are still empty on purpose.
          </p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {experiments.map((experiment) => (
            <LabShelfItem key={experiment.id} experiment={experiment} />
          ))}
        </ul>
      </div>
    </section>
  );
}
