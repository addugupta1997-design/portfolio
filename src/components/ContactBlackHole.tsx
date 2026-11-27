import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { BackSide, BufferAttribute, BufferGeometry, type Group } from "three";

const TONES = {
  core: "#0a0a0a",
  silver: "#d5d5d5",
  bright: "#f5f5f5",
  muted: "#a3a3a3",
} as const;

type Pointer = RefObject<{ x: number; y: number }>;

function BlackHole({ pointer }: { pointer: Pointer }) {
  const group = useRef<Group>(null);
  const disk = useRef<Group>(null);
  const precession = useRef<Group>(null);
  const { size } = useThree();
  const baseScale = size.width < size.height ? 0.78 : 0.82;

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const step = Math.min(delta, 0.05);
    const time = clock.elapsedTime;
    const tilt = pointer.current;

    g.rotation.x += (0.18 + tilt.y * 0.12 - g.rotation.x) * 0.06;
    g.rotation.y += (tilt.x * 0.18 - g.rotation.y) * 0.06;

    // The core stays centered; the disk assembly circles it continuously.
    if (precession.current) precession.current.rotation.y = time * 0.09;
    if (disk.current) disk.current.rotation.z += step * 0.12;

    g.scale.setScalar(baseScale);
    g.position.y = 0;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[0.56, 48, 48]} />
        <meshBasicMaterial color={TONES.core} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.63, 48, 48]} />
        <meshBasicMaterial color={TONES.muted} transparent opacity={0.14} side={BackSide} />
      </mesh>
      <group ref={precession}>
        <group ref={disk} rotation={[1.05, 0, 0]}>
          <mesh>
            <torusGeometry args={[1.12, 0.05, 20, 160]} />
            <meshStandardMaterial
              color={TONES.silver}
              metalness={0.9}
              roughness={0.25}
              emissive={TONES.muted}
              emissiveIntensity={0.3}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[0.86, 0.018, 12, 140]} />
            <meshStandardMaterial
              color={TONES.bright}
              metalness={0.85}
              roughness={0.18}
              emissive={TONES.silver}
              emissiveIntensity={0.35}
            />
          </mesh>
          {[1.34, 1.52, 1.7].map((radius, index) => (
            <mesh key={radius} rotation={[0, 0, index * 0.15]}>
              <torusGeometry args={[radius, 0.006, 6, 140]} />
              <meshBasicMaterial color={TONES.muted} transparent opacity={0.22 - index * 0.05} />
            </mesh>
          ))}
        </group>
        <mesh position={[1.36, 0, 0]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color={TONES.bright} />
        </mesh>
      </group>
    </group>
  );
}

type DustParticle = {
  angle: number;
  radius: number;
  speed: number;
  spiral: number;
  depth: number;
  tone: number;
};

const DUST_COUNT = 64;

function Dust() {
  const reduced = useRef(false);

  const particles = useRef<DustParticle[]>(
    Array.from({ length: DUST_COUNT }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 0.7 + Math.random() * 1.05,
      speed: 0.045 + Math.random() * 0.045,
      spiral: 0.1 + Math.random() * 0.16,
      depth: (Math.random() - 0.5) * 0.36,
      tone: 0.55 + Math.random() * 0.45,
    })),
  );

  const geometry = useMemo(() => {
    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(new Float32Array(DUST_COUNT * 3), 3));
    buffer.setAttribute("color", new BufferAttribute(new Float32Array(DUST_COUNT * 3), 3));
    return buffer;
  }, []);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (reduced.current) return;
    const step = Math.min(delta, 0.05);
    const position = geometry.getAttribute("position") as BufferAttribute;
    const color = geometry.getAttribute("color") as BufferAttribute;

    particles.current.forEach((particle, index) => {
      if (particle.radius < 0.66) {
        particle.radius = 1.72 + Math.random() * 0.12;
        particle.angle = Math.random() * Math.PI * 2;
        particle.depth = (Math.random() - 0.5) * 0.36;
      }

      particle.radius -= step * particle.speed * (1 + Math.max(0, 1.4 - particle.radius) * 0.8);
      particle.angle += step * particle.spiral * (1 + Math.max(0, 1.6 - particle.radius) * 0.4);

      const fade = Math.min(1, Math.max(0, (particle.radius - 0.64) / 0.28));
      const shade = particle.tone * fade;
      position.setXYZ(
        index,
        Math.cos(particle.angle) * particle.radius,
        Math.sin(particle.angle) * particle.radius,
        particle.depth,
      );
      color.setXYZ(index, shade, shade, shade);
    });

    position.needsUpdate = true;
    color.needsUpdate = true;
  });

  return (
    <points
      geometry={geometry}
      rotation={[1.05, 0, 0]}
      raycast={() => null}
      frustumCulled={false}
    >
      <pointsMaterial
        size={2}
        sizeAttenuation={false}
        vertexColors
        transparent
        opacity={0.32}
        depthWrite={false}
        color="#ffffff"
      />
    </points>
  );
}

export function BlackHoleFallback() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-xs" aria-hidden="true">
      <div className="absolute inset-[18%] rounded-full bg-bg shadow-[0_0_3rem_rgb(163_163_163_/_0.25)]" />
      <div className="absolute inset-[12%] rounded-full border border-metal/40" />
      <div className="absolute inset-[26%] rounded-full border border-line" />
    </div>
  );
}

export default function ContactBlackHole() {
  const wrapper = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging) return;
    const rect = wrapper.current?.getBoundingClientRect();
    if (!rect) return;
    pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
  };

  return (
    <div
      ref={wrapper}
      className="contact-blackhole-canvas relative h-full w-full"
      data-dragging={dragging}
      role="img"
      aria-label="Interactive monochrome black hole — drag to orbit"
      onPointerMove={onPointerMove}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => {
        pointer.current.x = 0;
        pointer.current.y = 0;
        setDragging(false);
      }}
    >
      <Canvas
        className="h-full w-full"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.6], fov: 32 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} />
        <directionalLight position={[-5, -1, 3]} intensity={1.2} color={TONES.muted} />
        <pointLight position={[0, 1.5, 3]} intensity={5} distance={12} />
        <BlackHole pointer={pointer} />
        <Dust />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.75}
        />
      </Canvas>
    </div>
  );
}
