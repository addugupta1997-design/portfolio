import { useEffect, useRef, useState } from "react";
import { fragmentSource, STUDIES, VERTEX, type StudyId } from "@/lib/shaders";
import { cn } from "@/lib/utils";

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "Shader failed to compile.";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

export function ShaderStudy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holdRef = useRef(false);
  const studyRef = useRef<StudyId>("silk");
  const [study, setStudy] = useState<StudyId>("silk");
  const [hold, setHold] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    studyRef.current = study;
  }, [study]);

  useEffect(() => {
    holdRef.current = hold;
  }, [hold]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const index = Number(event.key) - 1;
      if (index >= 0 && index < STUDIES.length) setStudy(STUDIES[index].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setError("This browser has no WebGL2, so the plate stays blank.");
      return;
    }

    let programs: Partial<Record<StudyId, WebGLProgram>> = {};
    try {
      const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
      if (!vertex) throw new Error("Could not create the vertex shader.");
      for (const item of STUDIES) {
        const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource(item.id));
        if (!fragment) throw new Error("Could not create a fragment shader.");
        const program = gl.createProgram();
        if (!program) throw new Error("Could not create a shader program.");
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        gl.deleteShader(fragment);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          const log = gl.getProgramInfoLog(program) ?? "Link failed.";
          gl.deleteProgram(program);
          throw new Error(log);
        }
        programs[item.id] = program;
      }
      gl.deleteShader(vertex);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The shader did not compile.");
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const pointer = { x: 0.5, y: 0.55 };
    let lastMove = 0;
    let time = 0;
    let previous = performance.now();
    let frame = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cap = rect.width < 700 ? 1 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, cap);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width;
      pointer.y = 1 - (event.clientY - rect.top) / rect.height;
      lastMove = performance.now();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (!reduce && !holdRef.current) time += dt;
      if (!reduce && now - lastMove > 900) {
        pointer.x = 0.5 + Math.sin(time * 0.35) * 0.16;
        pointer.y = 0.55 + Math.cos(time * 0.28) * 0.1;
      }
      resize();
      const program = programs[studyRef.current];
      if (program) {
        gl.useProgram(program);
        gl.uniform1f(gl.getUniformLocation(program, "u_time"), time);
        gl.uniform2f(gl.getUniformLocation(program, "u_resolution"), canvas.width, canvas.height);
        gl.uniform2f(gl.getUniformLocation(program, "u_pointer"), pointer.x, pointer.y);
        const steps = canvas.width < 800 ? 28 : 48;
        gl.uniform1f(gl.getUniformLocation(program, "u_steps"), steps);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    canvas.addEventListener("pointermove", onPointer);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      for (const program of Object.values(programs)) {
        if (program) gl.deleteProgram(program);
      }
      programs = {};
      gl.deleteBuffer(buffer);
    };
  }, []);

  const active = STUDIES.find((item) => item.id === study) ?? STUDIES[0];

  return (
    <div>
      <div className="border border-ink/15 bg-bg">
        <canvas
          ref={canvasRef}
          className="block aspect-[4/5] w-full sm:aspect-[16/10]"
          role="img"
          aria-label={`${active.label}. ${active.note}`}
        />
      </div>
      {error ? <p className="mt-4 text-sm text-ink/70">{error}</p> : null}
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Shader studies">
        {STUDIES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === study}
            className={cn(
              "min-h-11 border px-4 text-label uppercase",
              item.id === study ? "border-ink bg-ink text-paper" : "border-ink/20 text-ink/70",
            )}
            onClick={() => setStudy(item.id)}
          >
            0{index + 1} {item.label}
          </button>
        ))}
        <button
          type="button"
          className="min-h-11 border border-ink/20 px-4 text-label text-ink/70 uppercase"
          aria-pressed={hold}
          onClick={() => setHold((value) => !value)}
        >
          {hold ? "Run" : "Hold"}
        </button>
      </div>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/75">{active.note}</p>
      <p className="mt-3 text-label text-ink/45 uppercase">Move across the plate. Keys 1 to 6 switch studies.</p>
    </div>
  );
}
