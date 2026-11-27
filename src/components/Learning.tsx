const interests = [
  "Modern frontend development",
  "JavaScript and advanced web technologies",
  "Software engineering",
  "Artificial intelligence",
  "Interactive 3D experiences",
];

export function Learning() {
  return (
    <section id="learning" className="bg-paper text-ink">
      <div className="grid gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-28">
        <div className="reveal lg:col-span-5">
          <p className="text-label uppercase text-ink/55">Now</p>
          <h2 className="text-section mt-6">Always exploring what's next.</h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-ink/70 md:text-base">
            This is not a timeline of jobs or awards. It is what I am trying to understand by building — early
            in the work, and happy to stay a student of it.
          </p>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {interests.map((interest, index) => (
            <li key={interest} className="reveal flex gap-6 border-t border-ink/10 py-5">
              <span className="font-mono text-sm text-ink/40">0{index + 1}</span>
              <span className="text-xl font-medium tracking-tight sm:text-2xl">{interest}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
