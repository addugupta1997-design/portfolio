export const STUDIES = [
  {
    id: "silk",
    label: "Silk",
    note: "Two noise fields push each other, so the surface folds like cloth.",
  },
  {
    id: "halftone",
    label: "Halftone",
    note: "Tone broken into dots, the way a printed screen holds a photograph.",
  },
  {
    id: "rings",
    label: "Rings",
    note: "Waves leave the pointer and a second point. Where they meet, the lines tighten.",
  },
  {
    id: "contour",
    label: "Contour",
    note: "A height field drawn as map lines. The pointer slides the terrain.",
  },
  {
    id: "grain",
    label: "Grain",
    note: "A soft exposure and film grain. The pointer carries the light.",
  },
  {
    id: "metal",
    label: "Metal",
    note: "A small form marched in the shader. The pointer is the lamp.",
  },
] as const;

export type StudyId = (typeof STUDIES)[number]["id"];

const PRELUDE = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_steps;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

vec2 aspect() {
  return (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
}
`;

const BODY: Record<StudyId, string> = {
  silk: `
void main() {
  vec2 p = aspect();
  p += (u_pointer - 0.5) * 0.45;
  float t = u_time * 0.15;
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm(p + 1.8 * q + vec2(1.7, 9.2) + t * 0.35),
    fbm(p + 1.8 * q + vec2(8.3, 2.8) - t * 0.25)
  );
  float f = fbm(p + 2.2 * r);
  float ridge = 1.0 - smoothstep(0.0, 0.045, abs(f - 0.52));
  vec3 col = mix(vec3(0.05), vec3(0.82), smoothstep(0.15, 0.9, f));
  col += ridge * 0.28;
  fragColor = vec4(col, 1.0);
}
`,
  halftone: `
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.y;
  float scale = 46.0;
  vec2 cell = fract(uv * scale) - 0.5;
  vec2 id = floor(uv * scale);
  vec2 drift = (u_pointer - 0.5) * 6.0;
  float n = fbm(id * 0.12 + drift + u_time * 0.04);
  float rad = mix(0.02, 0.48, n);
  float ink = 1.0 - smoothstep(rad - 0.04, rad, length(cell));
  vec3 col = mix(vec3(0.93), vec3(0.07), ink);
  fragColor = vec4(col, 1.0);
}
`,
  rings: `
void main() {
  vec2 p = aspect();
  vec2 a = (u_pointer - 0.5) * vec2(1.3, 1.0);
  vec2 b = vec2(-0.35, 0.2);
  float w = sin(length(p - a) * 42.0 - u_time * 2.2);
  w += sin(length(p - b) * 34.0 + u_time * 1.5);
  w += sin(length(p) * 22.0 - u_time * 0.8);
  float line = smoothstep(0.18, 0.0, abs(fract(w * 0.5) - 0.5) - 0.42);
  float tone = w * 0.08 + 0.08;
  vec3 col = vec3(tone) + vec3(line) * 0.85;
  fragColor = vec4(col, 1.0);
}
`,
  contour: `
void main() {
  vec2 p = aspect() * 1.6;
  p += (u_pointer - 0.5) * 0.8;
  float h = fbm(p + u_time * 0.05);
  float bands = abs(fract(h * 11.0) - 0.5);
  float line = 1.0 - smoothstep(0.015, 0.06, bands);
  float shade = smoothstep(0.2, 0.85, h);
  vec3 col = mix(vec3(0.05), vec3(0.22), shade);
  col = mix(col, vec3(0.9), line);
  fragColor = vec4(col, 1.0);
}
`,
  grain: `
void main() {
  vec2 p = aspect();
  vec2 light = (u_pointer - 0.5) * vec2(1.2, 1.0);
  float falloff = exp(-dot(p - light, p - light) * 2.4);
  float body = fbm(p * 2.2 + u_time * 0.04) * 0.35 + 0.2;
  float n = hash(gl_FragCoord.xy + fract(u_time * 13.0) * 80.0);
  float vig = smoothstep(1.25, 0.25, length(p));
  vec3 col = vec3(body * vig + falloff * 0.55);
  col += (n - 0.5) * 0.16;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`,
  metal: `
float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

float mapScene(vec3 p) {
  vec3 q = p;
  q.xz = rot(u_time * 0.25) * q.xz;
  q.xy = rot(0.5) * q.xy;
  float torus = sdTorus(q, vec2(0.78, 0.2));
  float ball = sdSphere(p - vec3(0.15, 0.55, 0.35), 0.28);
  float pin = length(p.xy - vec2(-0.05, 0.0)) - 0.045;
  pin = max(pin, abs(p.z) - 0.95);
  return min(min(torus, ball), pin);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.002, 0.0);
  return normalize(vec3(
    mapScene(p + e.xyy) - mapScene(p - e.xyy),
    mapScene(p + e.yxy) - mapScene(p - e.yxy),
    mapScene(p + e.yyx) - mapScene(p - e.yyx)
  ));
}

void main() {
  vec2 uv = aspect();
  vec3 ro = vec3(0.0, 0.15, 2.55);
  vec3 rd = normalize(vec3(uv, -1.35));
  float t = 0.0;
  float hit = 0.0;
  for (int i = 0; i < 48; i++) {
    if (float(i) >= u_steps) break;
    vec3 pos = ro + rd * t;
    float d = mapScene(pos);
    if (d < 0.002) {
      hit = 1.0;
      break;
    }
    t += d;
    if (t > 6.0) break;
  }
  vec3 col = vec3(0.035);
  if (hit > 0.5) {
    vec3 pos = ro + rd * t;
    vec3 n = normalAt(pos);
    vec3 light = normalize(vec3(u_pointer * 2.0 - 1.0, 0.85));
    float diff = clamp(dot(n, light), 0.0, 1.0);
    float spec = pow(clamp(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0, 1.0), 48.0);
    float fres = pow(1.0 - clamp(dot(n, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.0);
    col = vec3(0.04) + vec3(0.42) * diff + vec3(0.95) * spec + vec3(0.18) * fres;
  }
  fragColor = vec4(col, 1.0);
}
`,
};

export const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

export function fragmentSource(id: StudyId) {
  return PRELUDE + BODY[id];
}
