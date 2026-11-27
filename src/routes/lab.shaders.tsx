import { createFileRoute, Link } from "@tanstack/react-router";
import { ShaderStudy } from "@/components/ShaderStudy";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/lab/shaders")({
  head: () => ({
    meta: [
      { title: "Shader field — Aditya Gupta" },
      {
        name: "description",
        content:
          "A monochrome WebGL study: silk, halftone, rings, contour, grain, and a raymarched metal form.",
      },
    ],
  }),
  component: ShaderPage,
});

function ShaderPage() {
  return (
    <SiteShell>
      <article className="bg-paper px-5 pt-28 pb-20 text-ink sm:px-8 lg:px-12 lg:pt-32">
        <p className="text-label uppercase text-ink/55">
          <Link to="/" hash="lab" className="hover:text-ink">
            Creative lab
          </Link>
          <span> / 01</span>
        </p>
        <p className="mt-8 text-label uppercase text-ink/55">WebGL shader study</p>
        <h1 className="text-section mt-4 max-w-4xl">Light, written as code.</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink/75 md:text-lg">
          Six fragment shaders on one plate. No extra pictures — the image is the math, redrawn every frame.
          The palette stays monochrome so the structure of each effect stays readable.
        </p>
        <div className="mt-10">
          <ShaderStudy />
        </div>
        <p className="mt-10 max-w-xl text-sm leading-relaxed text-ink/60">
          Built with WebGL2 and GLSL. Silk, halftone, rings, contour, and grain are procedural. Metal is a
          short raymarch of a torus, a sphere, and a pin. Nothing here is a recorded video.
        </p>
      </article>
    </SiteShell>
  );
}
