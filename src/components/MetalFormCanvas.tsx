import { useEffect, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Group, MeshStandardMaterial } from "three";

const TONES = {
  chrome: "#e6e6e6",
  steel: "#9a9a9a",
  sphere: "#f2f2f2",
  rod: "#c8c8c8",
  rim: "#f5f5f5",
  wire: "#a3a3a3",
} as const;

const MAX_TILT_RAD = (6 * Math.PI) / 180;

type Blend = RefObject<number>;
type Pointer = RefObject<{ x: number; y: number }>;

/** Crossfades a pair of coincident meshes so the mode switch is not a hard cut. */
function FadeMaterial({
  tone,
  roughness,
  wireframe,
  blend,
}: {
  tone: string;
  roughness: number;
  wireframe: boolean;
  blend: Blend;
}) {
  const material = useRef<MeshStandardMaterial>(null);

  useFrame(() => {
    const m = material.current;
    if (!m) return;
    m.opacity = wireframe ? blend.current : 1 - blend.current;
    m.visible = m.opacity > 0.01;
  });

  return (
    <meshStandardMaterial
      ref={material}
      color={tone}
      metalness={0.9}
      roughness={roughness}
      wireframe={wireframe}
      emissive={wireframe ? tone : undefined}
      emissiveIntensity={wireframe ? 0.35 : 0}
      transparent
      depthWrite={!wireframe}
    />
  );
}

function RingAssembly({
  kind,
  variant,
  blend,
}: {
  kind: "outer" | "middle" | "inner";
  variant: "solid" | "wireframe";
  blend: Blend;
}) {
  const wireframe = variant === "wireframe";
  const tone = (solid: string) => (wireframe ? TONES.wire : solid);
  const roughness = (solid: number) => (wireframe ? 0.32 : solid);
  const segments = (solid: number) => (wireframe ? Math.max(6, Math.floor(solid / 2)) : solid);

  if (kind === "outer") {
    return (
      <mesh>
        <torusGeometry args={[1.38, 0.014, segments(24), wireframe ? 72 : 140]} />
        <FadeMaterial tone={tone(TONES.chrome)} roughness={roughness(0.16)} wireframe={wireframe} blend={blend} />
      </mesh>
    );
  }

  if (kind === "middle") {
    return (
      <mesh>
        <torusGeometry args={[1.12, 0.012, segments(24), wireframe ? 64 : 120]} />
        <FadeMaterial tone={tone(TONES.rod)} roughness={roughness(0.18)} wireframe={wireframe} blend={blend} />
      </mesh>
    );
  }

  return (
    <>
      <mesh>
        <torusGeometry args={[0.84, 0.018, segments(24), wireframe ? 56 : 110]} />
        <FadeMaterial tone={tone(TONES.steel)} roughness={roughness(0.22)} wireframe={wireframe} blend={blend} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.045, 1.68, 0.045]} />
        <FadeMaterial tone={tone(TONES.rod)} roughness={roughness(0.2)} wireframe={wireframe} blend={blend} />
      </mesh>
      {[0.84, -0.84].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <sphereGeometry args={[0.05, segments(16), segments(16)]} />
          <FadeMaterial tone={tone(TONES.rod)} roughness={roughness(0.2)} wireframe={wireframe} blend={blend} />
        </mesh>
      ))}
    </>
  );
}

function Sculpture({ wireframe, pointer }: { wireframe: boolean; pointer: Pointer }) {
  const group = useRef<Group>(null);
  const outer = useRef<Group>(null);
  const middle = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const blend = useRef(0);
  const reduced = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduced.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05);
    blend.current += ((wireframe ? 1 : 0) - blend.current) * Math.min(1, step * 6);

    const g = group.current;
    if (!g) return;
    const tilt = pointer.current;
    g.rotation.x += (0.25 + tilt.y * MAX_TILT_RAD - g.rotation.x) * 0.06;
    g.rotation.y += (tilt.x * MAX_TILT_RAD - g.rotation.y) * 0.06;
    g.position.y = reduced.current ? 0 : Math.sin(clock.elapsedTime * 0.5) * 0.04;

    if (reduced.current) return;
    const t = clock.elapsedTime;
    if (outer.current) outer.current.rotation.set(1.15 + Math.sin(t * 0.12) * 0.05, 0.2 + t * 0.03, 0.45 + t * 0.08);
    if (middle.current) middle.current.rotation.set(0.75 + Math.sin(t * 0.21) * 0.12, -0.6 - t * 0.11, -0.25 + t * 0.05);
    if (inner.current) inner.current.rotation.set(0.4 + Math.sin(t * 0.34) * 0.07, 0.9 + t * 0.16, 0.2 - t * 0.06);
  });

  return (
    <group ref={group} scale={1.1}>
      <group ref={outer} rotation={[1.15, 0.2, 0.45]}>
        <RingAssembly kind="outer" variant="solid" blend={blend} />
        <RingAssembly kind="outer" variant="wireframe" blend={blend} />
      </group>
      <group ref={middle} rotation={[0.75, -0.6, -0.25]}>
        <RingAssembly kind="middle" variant="solid" blend={blend} />
        <RingAssembly kind="middle" variant="wireframe" blend={blend} />
      </group>
      <group ref={inner} rotation={[0.4, 0.9, 0.2]}>
        <RingAssembly kind="inner" variant="solid" blend={blend} />
        <RingAssembly kind="inner" variant="wireframe" blend={blend} />
      </group>
      <mesh>
        <icosahedronGeometry args={[0.62, 0]} />
        <FadeMaterial tone={TONES.sphere} roughness={0.2} wireframe={false} blend={blend} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.62, 0]} />
        <FadeMaterial tone={TONES.wire} roughness={0.32} wireframe blend={blend} />
      </mesh>

    </group>
  );
}

export default function MetalFormCanvas({
  wireframe,
  pointer: pointerProp,
}: {
  wireframe: boolean;
  pointer?: Pointer;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const ownPointer = useRef({ x: 0, y: 0 });
  const pointer = pointerProp ?? ownPointer;
  const [dragging, setDragging] = useState(false);

  // OrbitControls captures the pointer during a drag; the release may not bubble back here.
  useEffect(() => {
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const onPointerLeave = () => setDragging(false);

  return (
    <div
      ref={wrapper}
      className="metal-form-canvas relative h-full w-full"
      data-dragging={dragging}
      role="img"
      aria-label="Interactive dark metal sculpture — drag to rotate"
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={onPointerLeave}
    >
      <Canvas
        className="h-full w-full"
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6.4], fov: 30 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <ambientLight intensity={0.5} color="#f5f5f5" />
        <directionalLight position={[4, 5, 6]} intensity={2.6} color="#ffffff" />
        <directionalLight position={[-5, -1, 3]} intensity={1.2} color="#d5d5d5" />
        <directionalLight position={[-3, 2, -5]} intensity={3} color={TONES.rim} />
        <pointLight position={[0, 1.5, 3]} intensity={5} distance={12} color="#ffffff" />
        <Sculpture wireframe={wireframe} pointer={pointer} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          enableZoom={false}
          enablePan={false}
          autoRotate={!dragging}
          autoRotateSpeed={0.6}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.75}
        />
      </Canvas>
    </div>
  );
}
