export type ToolkitItem = {
  name: string;
  note: string;
};

export type ToolkitGroup = {
  id: "development" | "creative" | "ai";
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
      { name: "Python", note: "A language I use while learning to write small programs." },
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
