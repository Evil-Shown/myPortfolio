// Everything shown on the site lives here. Add an entry, commit, push.
export const profile = {
  name: "Damitha",
  handle: "damitha",
  github: "Evil-Shown",
  role: "Software Engineer · DevOps & AI/ML",
  tagline: "I build full-stack systems, computer-vision pipelines and AI agents, and ship them into real companies.",
  about: [
    "Third-year Software Engineering undergraduate (SLIIT, BSc Hons IT, expected 2027) with industry experience across full-stack development, computer vision and DevOps.",
    "Associate Software Engineer on the SPIL Labs AI & ML team, automating and integrating AI across the company's existing glass-industry software and building an in-house AI harness, SPIL AURA.",
    "Previously a solo developer on three R&D systems during my SPIL Labs internship, forming an end-to-end pipeline from a photo of a physical glass board to CNC-ready manufacturing code, now in active use by the engineering team.",
    "Working toward a DevOps specialisation on top of core engineering fundamentals: Kubernetes, AWS and Terraform are in progress.",
  ],
  // Leave a value empty to hide it.
  email: "damitharaveesh@gmail.com",
  linkedin: "https://www.linkedin.com/in/damitha-samarakoon",
  cvUrl: "",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "Java", "TypeScript / JavaScript", "Rust", "C", "C++", "C#", "Kotlin", "PHP"] },
  { group: "Frameworks", items: ["React.js", "Three.js", "Node.js", "Express.js", "Electron.js"] },
  { group: "DevOps & Tools", items: ["Docker & Docker Compose", "Git / GitHub", "Linux", "CI/CD", "NSSM", "IIS"] },
  { group: "Data & Computer Vision", items: ["MySQL", "MongoDB", "Redis", "OpenCV (ArUco calibration, contour & vector pipelines)"] },
  { group: "AI / ML", items: ["AI agents", "Agent harnesses", "Local models", "Cloud models", "Tokenization", "AI integration & automation"] },
  { group: "In progress", items: ["Kubernetes", "AWS (CLF-C02 track)", "Terraform (SAA-C03 track)"] },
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
  image?: string;      // Unsplash photo id or full image URL, used as the cover
  steps?: string[];    // short pipeline shown as an animated flow
};

export const projects: Project[] = [
  {
    name: "Huawei B310s-927 Firmware Reverse Engineering & Carrier Unlock",
    image: "1518770660439-4636190af475", steps: ["Map firmware", "Crack signing", "Build image", "Flash", "Unlock"],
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
  {
    name: "Chitra Cinema",
    image: "1489599849927-2ee91cede3ba",
    summary: "A live streaming platform for Sri Lankan audiences, with catalogue browsing, live TV and a desktop app.",
    tags: ["Next.js", "TypeScript", "Express", "Expo", "Electron"],
    status: "Live",
    detail: [
      "Architected and built a multi-surface product: a web front end, an API, a mobile app and a Windows desktop app.",
    ],
    highlights: [
      "Movie and series catalogue browsing from TMDB and OMDB.",
      "HLS live TV playback and subtitle proxying.",
      "Desktop app packaged as a multi-process Electron shell that orchestrates bundled Next.js and Express services, built with PowerShell automation.",
      "Windows NSIS installer with GitHub Releases auto-update.",
    ],
    stats: [
      { label: "Platforms", value: "Web, mobile, desktop" },
      { label: "Auto-update", value: "GitHub Releases" },
    ],
  },
  {
    name: "GSAP Board Scanner",
    image: "1581091226825-a6a2a5aee158", steps: ["Photo", "Calibrate", "Contour", "Vectorise", "CAD"],
    summary: "A computer-vision pipeline that turns photos of physical glass boards into clean vector geometry for CAD.",
    tags: ["Python", "OpenCV", "Computer Vision"],
    status: "In use",
    date: "2026-08",
    highlights: [
      "ArUco marker calibration and perspective-warp correction.",
      "Contour detection and Douglas-Peucker vectorisation.",
      "Output is imported straight into the company's CAD editor. Built during my SPIL Labs internship.",
    ],
  },
  {
    name: "Shape Drawer CAD Editor",
    image: "1461749280684-dccba630e2f6", steps: ["Draw shape", "Add guides", "Export JSON", "Java render"],
    summary: "A parametric 2D shape editor for designing manufacturable glass shapes.",
    tags: ["React", "Three.js", "Java"],
    status: "In use",
    date: "2026-08",
    highlights: [
      "Contributed to the React and Three.js editor.",
      "Designed a JSON dimension-guide contract with a downstream Java rendering service, embedding geometry metadata at export time. This removed a recurring class of cross-system rendering bugs.",
    ],
  },
  {
    name: "Airline Ticket Reservation System",
    image: "1436491865332-7a61a109cc05",
    summary: "A MERN-stack booking platform built as a SLIIT team project.",
    tags: ["MERN", "Stripe"],
    detail: ["Team project as Project Leader. I owned user profile management, the full backend and the Stripe payment integration."],
  },
  {
    name: "Land Sales Management System",
    image: "1500382017468-9049fed747ef",
    summary: "A full-stack land sales application that I built solo, end to end.",
    tags: ["PHP", "MySQL"],
  },
  {
    name: "Online Shopping Store System",
    image: "1472851294608-062f824d29cc",
    summary: "A Java online store built as a SLIIT team project.",
    tags: ["Java"],
    detail: ["Team project as Project Leader. I led the team and owned user profiles with session-based login and registration."],
  },
  { name: "Mini ERP systems", image: "1460925895917-afdab827c52f", summary: "Simple, focused ERP systems built as side projects.", tags: ["ERP"] },
  { name: "3D Glass Cutting Simulator", image: "1504639725590-34d0984388bd", summary: "A 3D simulator of the glass cutting process.", tags: ["3D", "Simulation"] },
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

export type Job = { title: string; org?: string; period?: string; place?: string; detail: string };

export const experience: Job[] = [
  {
    title: "Associate Software Engineer",
    org: "SPIL Labs · AI & ML Team",
    period: "Aug 2026 – Present",
    place: "Nugegoda, Sri Lanka",
    detail: "Automating and integrating AI across the existing SPIL glass-industry products, and building the company's in-house AI harness, SPIL AURA.",
  },
  {
    title: "Software Engineering Intern",
    org: "SPIL Labs · SPIL Opti Team",
    period: "Feb 2026 – Aug 2026",
    place: "Industrial placement",
    detail: "Solo developer on three R&D systems: the GSAP Board Scanner, the Shape Drawer CAD editor and the Geometry Core engine.",
  },
  {
    title: "Implementation engineer",
    detail: "Getting systems deployed and working for the people who use them.",
  },
];

export const education: Job[] = [
  {
    title: "BSc (Hons) in Information Technology",
    org: "SLIIT",
    period: "Expected 2027",
    detail: "Specialising in Information Technology. Relevant coursework: Advanced Database Systems, Network Design & Management, Software Process & DevOps/SQA, Stakeholder Management, Frameworks & REST API Development.",
  },
  { title: "G.C.E. Advanced Level (Maths Stream)", period: "2022", detail: "C1 S2" },
  { title: "G.C.E. Ordinary Level", period: "2017", detail: "A5 B2 C2" },
];
