// Everything shown on the site lives here. Add an entry, commit, push.
export const profile = {
  name: "Damitha",
  handle: "damitha",
  github: "Evil-Shown",
  role: "Full-Stack & AI Engineer",
  tagline: "I build web systems, AI agents and the harnesses around them.",
  about: [
    "Full-stack engineer working across front end and back end, and as an implementation engineer.",
    "Currently in an AI/ML team, building AI agents and harnesses with local and cloud models, token-aware integration and automation.",
    "I like bringing AI into how companies actually work.",
  ],
  // Leave a value empty to hide it.
  email: "",
  linkedin: "",
  cvUrl: "",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Java", "TypeScript", "Rust", "C# (working knowledge)"] },
  { group: "Engineering", items: ["Full-stack", "Front end", "Back end", "Implementation"] },
  { group: "AI / ML", items: ["AI agents", "Agent harnesses", "Local models", "Cloud models", "Tokenization", "AI integration & automation"] },
  { group: "Platforms", items: ["Docker", "Linux (working knowledge)", "ERP systems"] },
];

export type Project = { name: string; summary: string; tags: string[]; status?: string; url?: string };

export const projects: Project[] = [
  { name: "Chitra Cinema", summary: "A cinema system that is live and in use.", tags: ["Full-stack"], status: "Live" },
  { name: "Mini ERP systems", summary: "Simple, focused ERP systems built as side projects.", tags: ["ERP"] },
  { name: "3D Glass Cutting Simulator", summary: "A 3D simulator of the glass cutting process.", tags: ["3D", "Simulation"] },
];

export type Achievement = { date: string; title: string; detail: string; tags: string[] };

// Newest first. Dates are YYYY-MM-DD.
export const achievements: Achievement[] = [
  {
    date: "2026-12-25",
    title: "Router firmware upgrade & security findings",
    detail: "Carried out a router firmware upgrade and identified vulnerabilities along the way.",
    tags: ["Security", "Networking"],
  },
];

export const experience: { title: string; detail: string }[] = [
  { title: "AI/ML team (current)", detail: "Developing AI agents and harnesses, model integration and automation." },
  { title: "Implementation engineer", detail: "Getting systems deployed and working for the people who use them." },
  { title: "Internship", detail: "Completed." },
];
