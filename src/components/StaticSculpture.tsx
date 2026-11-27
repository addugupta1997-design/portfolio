export function StaticSculpture() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm" aria-hidden="true">
      <div className="spin-slow absolute inset-[8%] rounded-full border border-line" />
      <div className="absolute inset-[18%] rounded-full border border-steel/70" />
      <div className="absolute inset-[30%] rounded-full border border-line" />
      <div className="metal-orb absolute top-1/2 left-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <div className="metal-disc absolute top-[18%] right-[16%] h-14 w-14 rounded-full" />
      <div className="absolute top-[12%] bottom-[12%] left-1/2 w-px -translate-x-1/2 bg-metal/80" />
    </div>
  );
}
