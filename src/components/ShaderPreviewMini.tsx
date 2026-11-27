import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

const MODES = [
  { id: 0, label: "Waves" },
  { id: 1, label: "Dots" },
  { id: 2, label: "Contour" },
] as const;

const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform float u_time;
uniform vec2 u_resolution;
uniform int u_mode;

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  vec3 col = vec3(0.039);
  if (u_mode == 0) {
    float w = sin(p.x * 16.0 + u_time * 1.1)
            + sin(p.y * 13.0 - u_time * 0.8)
            + sin((p.x + p.y) * 9.0 + u_time * 0.5);
    float line = 1.0 - smoothstep(0.02, 0.12, abs(fract(w * 0.35) - 0.5));
    col = mix(vec3(0.039), vec3(0.898), line * 0.9);
  } else if (u_mode == 1) {
    vec2 cell = fract(p * 20.0) - 0.5;
    float field = 0.5 + 0.5 * sin(p.x * 5.0 + u_time * 0.5) * cos(p.y * 4.0 - u_time * 0.3);
    float radius = mix(0.1, 0.45, field);
    float ink = 1.0 - smoothstep(radius - 0.05, radius, length(cell));
    col = mix(vec3(0.898), vec3(0.05), ink);
  } else {
    float h = sin(p.x * 4.0 + u_time * 0.3) * 0.5 + sin(p.y * 5.5 - u_time * 0.22) * 0.5;
    float band = abs(fract(h * 5.0) - 0.5);
    float line = 1.0 - smoothstep(0.02, 0.09, band);
    col = mix(vec3(0.039), vec3(0.898), line);
  }
  fragColor = vec4(col, 1.0);
}
`;

type Engine = {
  start: () => void;
  stop: () => void;
  renderOnce: () => void;
  setMode: (mode: number) => void;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function ShaderPreviewMini() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const disposeTimer = useRef<number | null>(null);
  const activeRef = useRef(false);
  const reduceRef = useRef(false);
  const [active, setActive] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [mode, setMode] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (disposeTimer.current !== null) {
      clearTimeout(disposeTimer.current);
      disposeTimer.current = null;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      setError("No WebGL2 here — the plate stays on a still frame.");
      return;
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      setError("The preview shader could not be built.");
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setError("The preview shader could not be linked.");
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, "u_time");
    const resolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const modeLoc = gl.getUniformLocation(program, "u_mode");
    let raf: number | null = null;
    let time = 0;
    let mode = 0;
    let previous = performance.now();

    const running = () => activeRef.current && !reduceRef.current;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const paint = (now: number) => {
      if (running()) time += Math.min(0.05, (now - previous) / 1000);
      previous = now;
      resize();
      gl.useProgram(program);
      gl.uniform1f(timeLoc, time);
      gl.uniform2f(resolutionLoc, canvas.width, canvas.height);
      gl.uniform1i(modeLoc, mode);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      paint(now);
      raf = running() ? requestAnimationFrame(tick) : null;
    };
    const start = () => {
      if (raf === null && running()) {
        previous = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const stop = () => {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
    };
    engine.current = {
      start,
      stop,
      renderOnce: () => {
        time = 0;
        paint(performance.now());
      },
      setMode: (next) => {
        mode = next;
        if (raf === null) {
          time = 0;
          paint(performance.now());
        }
      },
    };
    engine.current.renderOnce();

    return () => {
      stop();
      engine.current = null;
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      // StrictMode replays effects; defer context loss so a remount can cancel it.
      disposeTimer.current = window.setTimeout(() => {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        disposeTimer.current = null;
      }, 0);
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    activeRef.current = active;
    reduceRef.current = reduce;
    if (active && !reduce) engine.current?.start();
    else {
      engine.current?.stop();
      engine.current?.renderOnce();
    }
  }, [active, reduce]);

  useEffect(() => {
    engine.current?.setMode(mode);
  }, [mode]);

  const onPointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setActive(true);
  };
  const onPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setActive(false);
  };

  return (
    <div className="w-44" onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      <div className="border border-ink/25 bg-bg">
        <canvas
          ref={canvasRef}
          className="block aspect-video w-full"
          role="img"
          aria-label={`Monochrome shader preview: ${MODES[mode].label}`}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") setActive((value) => !value);
          }}
        />
      </div>
      <div
        className="mt-2 inline-flex flex-nowrap items-center gap-1.5"
        role="group"
        aria-label="Shader preview mode"
      >
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            className="shader-mode min-h-8 shrink-0 whitespace-nowrap px-1.5 text-label uppercase"
            onFocus={() => setActive(true)}
            onBlur={() => setActive(false)}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {error ? <p className="mt-2 text-label text-ink/50">{error}</p> : null}
    </div>
  );
}
