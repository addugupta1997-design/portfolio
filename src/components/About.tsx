import { SectionEyebrow } from "@/components/SectionEyebrow";

const principles = [
  {
    number: "01",
    title: "Build",
    text: "Learn by creating real projects.",
  },
  {
    number: "02",
    title: "Explore",
    text: "Experiment with technologies and new ideas.",
  },
  {
    number: "03",
    title: "Improve",
    text: "Refine, question and continuously learn.",
  },
];

export function About() {
  return (
    <section id="about" className="bg-paper py-20 text-ink lg:py-28">
      <div className="px-5 sm:px-8 lg:px-12">
        <div className="grid items-start gap-10 lg:grid-cols-[55fr_45fr] lg:gap-x-14">
          {/* ── Left column: copy + pillars ── */}
          <div>
            <div className="reveal">
              <SectionEyebrow className="text-ink/55">01 / About</SectionEyebrow>
              <h2 className="text-section mt-6">Curiosity is where everything begins.</h2>
            </div>

            {/* Bio paragraphs — stacked vertically */}
            <div className="reveal mt-8 flex flex-col gap-5">
              <p className="max-w-xl text-base leading-relaxed text-ink/75 md:text-lg">
                I'm interested in how technology can transform ideas into useful and engaging experiences. My
                journey involves exploring frontend development, experimenting with creative tools and building
                projects that challenge me to learn something new.
              </p>
              <p className="max-w-xl text-base leading-relaxed text-ink/75 md:text-lg">
                I enjoy the process of turning concepts into working interfaces — from the first sketch to the
                final interaction.
              </p>
            </div>

            {/* Pillars — thin-bordered horizontal rows */}
            <ol className="reveal mt-10 border-t border-ink/10">
              {principles.map((item) => (
                <li
                  key={item.number}
                  tabIndex={0}
                  className="principle-card grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-ink/10 py-4 sm:grid-cols-[2.5rem_6.5rem_1fr]"
                >
                  <p className="font-mono text-sm text-ink/45">{item.number}</p>
                  <h3 className="text-lg font-medium tracking-tight">{item.title}</h3>
                  <p className="col-span-2 text-sm leading-relaxed text-ink/70 sm:col-span-1">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* ── Right column: frameless portrait. Swap `src` to drop in another image. ── */}
          <div className="reveal -mb-20 flex items-end justify-center self-end lg:-mb-28 lg:justify-end lg:pr-8">
            <img className="portrait-img" src="/portrait.png" alt="Aditya Gupta" />
          </div>
        </div>
      </div>
    </section>
  );
}
