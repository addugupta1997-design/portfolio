import { lazy, Suspense, useEffect, useState, type RefObject } from "react";
import { StaticSculpture } from "@/components/StaticSculpture";

const MetalFormCanvas = lazy(() => import("@/components/MetalFormCanvas"));

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function HeroVisual({
  wireframe,
  pointer,
}: {
  wireframe: boolean;
  pointer: RefObject<{ x: number; y: number }>;
}) {
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setInteractive(!reduce.matches && canUseWebGL());
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm p-3 lg:aspect-auto lg:h-96 lg:max-w-none lg:p-5">
      {interactive ? (
        <Suspense fallback={<StaticSculpture />}>
          <MetalFormCanvas wireframe={wireframe} pointer={pointer} />
        </Suspense>
      ) : (
        <StaticSculpture />
      )}
    </div>
  );
}
