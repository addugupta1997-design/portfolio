export type ToolkitItem = {
  name: string;
  note: string;
};

export type ToolkitGroup = {
  id: "development" | "spatial" | "creative" | "ai";
  label: string;
  items: ToolkitItem[];
};

export const toolkitGroups: ToolkitGroup[] = [
  {
    id: "development",
    label: "Development",
    items: [
      { name: "HTML5", note: "Structure and semantics for the pages I build." },
      { name: "CSS3", note: "Layout, type, and visual systems in the browser." },
      { name: "JavaScript", note: "The language behind the interfaces, motion, and 3D on these sites." },
      { name: "React", note: "Component structure for NearGrow Ads and this portfolio." },
      { name: "TypeScript", note: "Used on TapGrow to keep the data and the interface in check." },
      { name: "Vite", note: "The build tool for the three project sites and this portfolio." },
      { name: "Python", note: "A language I use while learning to write small programs." },
    ],
  },
  {
    id: "spatial",
    label: "3D & creative coding",
    items: [
      { name: "Three.js", note: "The metal study in the hero is drawn with it." },
      { name: "React Three Fiber", note: "How that Three.js scene sits inside the React page." },
      {
        name: "WebGL & GLSL",
        note: "The shader study: silk, halftone, rings, contour, grain, and a small metal form.",
      },
      { name: "CSS 3D", note: "Depth on these toolkit plates, without a second canvas." },
    ],
  },
  {
    id: "creative",
    label: "Creative tools",
    items: [
      { name: "Canva", note: "Quick layout studies and simple visual assets." },
      { name: "Video editing", note: "Cutting and pacing short pieces of motion." },
    ],
  },
  {
    id: "ai",
    label: "AI & workflows",
    items: [
      { name: "AI tools", note: "Assistants I use while exploring an idea — not a substitute for building it." },
      { name: "Prompt engineering", note: "Writing clearer prompts so a tool is actually useful." },
      { name: "AI-assisted experimentation", note: "Trying things, then checking the result myself." },
    ],
  },
];

export const totalTools = toolkitGroups.reduce((count, group) => count + group.items.length, 0);
