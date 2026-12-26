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

export type Project = {
  name: string;
  summary: string;
  tags: string[];
  status?: string;
  url?: string;        // live / demo site
  repo?: string;       // source repository
  date?: string;       // YYYY-MM or YYYY-MM-DD
  featured?: boolean;  // pins to the top with a highlight
  detail?: string[];   // extra paragraphs shown in the pop-up
  highlights?: string[]; // bullet points of what was done
  stats?: { label: string; value: string }[]; // small figure grid
};

export const projects: Project[] = [
  {
    name: "Huawei B310s-927 Firmware Reverse Engineering & Carrier Unlock",
    summary:
      "Reverse-engineered a carrier-locked Huawei router's Balong firmware format, RSA signing system and update validator; built and re-signed a minimal root-enabled firmware, flashed it through the router's own WebUI, and removed the SIM lock from a root shell — preserving device identity and using no hardware tools or paid unlock services.",
    tags: ["Embedded Systems", "Reverse Engineering", "Firmware", "Security", "Networking"],
    status: "Completed",
    date: "2026-12-25",
    featured: true,
    repo: "https://github.com/Evil-Shown/Huawei-B310-Router-Unlock",
    detail: [
      "A carrier-locked Huawei B310s-927 (HiSilicon hi6930, Balong V7R11, Linux 3.4.5) treated as a full embedded-systems research problem: understand the device, understand its update and verification logic, make the smallest safe modification, and prove it on live hardware under real brick risk.",
      "An audited third-party \"unlock\" image turned out to open a passwordless root shell and apply kernel /dev/kmem patches copied from a different model — with offsets that were wrong for this kernel. I rejected it and engineered a minimal, verifiable, identity-preserving alternative instead.",
    ],
    highlights: [
      "Mapped the Balong UPDATE container: typed sections, newc cpio filesystems, per-section CRC-16/X25 headers and a checksum for every 4 KiB block — a parser/builder that rebuilds a stock image byte-for-byte (all 14,208 blocks verifying).",
      "Reverse-engineered the signature system: RSASSA-PKCS1-v1_5 over SHA-256, RSA-2048, per-component 264-byte records; validated key extraction by re-signing a genuine image to a byte-identical copy.",
      "Built a minimal signed image changing only the system section's autorun.sh to start a password-protected, fail-closed telnet, with credentials shipped inside the read-only cpio.",
      "Root-caused a rejected flash (status 70) to the WebUI-version binding in huaweidload rather than guessing, and re-signed correctly for acceptance (status 90).",
      "Flashed via a Python client of the router's WebUI (token login, CSRF, multipart upload, status polling) behind a device-identity guard and single-attempt safety rails.",
      "Gained a root shell, bypassed the kernel AT datalock with a single RAM-only byte via /dev/kmem, backed up and cleared NV item 8268, and verified the unlock on a Hutch LTE SIM — IMEI, serial and MAC unchanged.",
      "Released a reproducible toolkit: 53 scripts, 15 technical documents, a one-command PowerShell unlocker and a signed release image, with keys and credentials kept out of the repo.",
    ],
    stats: [
      { label: "Time", value: "~12 h sprint" },
      { label: "Tool scripts", value: "53" },
      { label: "Docs", value: "15 (~2,000 lines)" },
      { label: "CRC blocks verified", value: "14,208" },
      { label: "Flash result", value: "Status 90 in ~136 s" },
      { label: "Device identity", value: "Unchanged" },
    ],
  },
  { name: "Chitra Cinema", summary: "A cinema system that is live and in use.", tags: ["Full-stack"], status: "Live" },
  { name: "Mini ERP systems", summary: "Simple, focused ERP systems built as side projects.", tags: ["ERP"] },
  { name: "3D Glass Cutting Simulator", summary: "A 3D simulator of the glass cutting process.", tags: ["3D", "Simulation"] },
];

export type Achievement = { date: string; title: string; detail: string; tags: string[] };

// Newest first. Dates are YYYY-MM-DD.
export const achievements: Achievement[] = [
  {
    date: "2026-12-25",
    title: "Reverse-engineered & carrier-unlocked a Huawei B310s-927 router in software",
    detail: "Reverse-engineered the router's Balong firmware container and RSA signing system, built and re-signed a minimal root-enabled image, flashed it through the WebUI, and cleared the SIM lock from a root shell — identity preserved, no hardware tools. Full write-up in Projects.",
    tags: ["Reverse Engineering", "Firmware", "Security", "Networking"],
  },
];

export const experience: { title: string; detail: string }[] = [
  { title: "AI/ML team (current)", detail: "Developing AI agents and harnesses, model integration and automation." },
  { title: "Implementation engineer", detail: "Getting systems deployed and working for the people who use them." },
  { title: "Internship", detail: "Completed." },
];
