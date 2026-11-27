export type ExperimentStatus = "published" | "forthcoming";

export type Experiment = {
  id: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  technologies: string[];
  status: ExperimentStatus;
  sourceUrl?: string;
  demoUrl?: string;
  demoPath?: string;
  specNote?: string;
  motif: "a" | "b" | "c" | "d" | "e" | "f";
};

/**
 * Add a published study by setting status to "published",
 * filling technologies, and adding sourceUrl and/or demoUrl.
 * Motif classes live in styles.css (motif-a … motif-f).
 */
export const experiments: Experiment[] = [
  {
    id: "field-notes",
    number: "01",
    title: "Shader field",
    category: "Creative Coding",
    summary:
      "Six monochrome fragment shaders on one plate — cloth, print dots, waves, map lines, grain, and a small metal form.",
    technologies: ["WebGL2", "GLSL"],
    status: "published",
    demoPath: "/lab/shaders",
    motif: "a",
  },
  {
    id: "harmonics",
    number: "02",
    title: "Harmonics",
    category: "Mathematical Visualizations",
    summary:
      "Reserved for a mathematical visual. The rules and the picture are still open.",
    technologies: [],
    status: "forthcoming",
    specNote:
      "Scope: settle the mathematical rule first, then decide whether it deserves a visual. No tool is chosen and no result is claimed.",
    motif: "b",
  },
  {
    id: "script-shelf",
    number: "03",
    title: "Script shelf",
    category: "Python Experiments",
    summary:
      "Reserved for small Python studies. No notebook or source is linked yet.",
    technologies: [],
    status: "forthcoming",
    specNote:
      "Scope: small Python studies kept as notes or scripts. Nothing is linked yet, so this slot is only a marker.",
    motif: "c",
  },
  {
    id: "prompt-room",
    number: "04",
    title: "Prompt room",
    category: "AI Experiments",
    summary:
      "Reserved for hands-on AI experiments. Not a finished demo — a place to put one.",
    technologies: [],
    status: "forthcoming",
    specNote:
      "Scope: hands-on AI experiments with the prompts and outcomes written down. This is not a finished demo.",
    motif: "d",
  },
  {
    id: "motion-study",
    number: "05",
    title: "Motion study",
    category: "Interactive Animations",
    summary:
      "Reserved for an interaction study. It will earn a live link when it exists.",
    technologies: [],
    status: "forthcoming",
    specNote:
      "Scope: one interaction study with a clear motion rule. A live link will appear only when the study exists.",
    motif: "e",
  },
  {
    id: "generative-plate",
    number: "06",
    title: "Generative plate",
    category: "Generative Visuals",
    summary:
      "Reserved for generative work. The plate is a marker, not a fake preview.",
    technologies: [],
    status: "forthcoming",
    specNote:
      "Scope: a generative plate with its rules documented. This plate is a marker, not a fake preview.",
    motif: "f",
  },
];
