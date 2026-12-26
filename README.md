<div align="center">

# 🖥️ Damitha — Portfolio

### A portfolio you *boot into*, not just scroll through.

An interactive developer portfolio: a hacking-style boot sequence, a hand-built **3D desk** with an old CRT PC, and a full **retro operating system** living inside that PC — with windows, a taskbar, a terminal, and a computer nested inside the computer.

**Software Engineer · DevOps & AI/ML** · Python · Java · TypeScript · Rust · Docker

[**View the code**](https://github.com/Evil-Shown/myPortfolio) · Light & dark themes · Mobile-friendly · Static (deploys anywhere)

</div>

---

## ✨ Experience it

| | |
|---|---|
| **1. Boot up** | A terminal-style boot sequence with matrix rain and scanlines. Skippable. |
| **2. The desk** | A procedural 3D scene — CRT monitor, keyboard, lamp, mug. Click the PC and the camera dives into the screen. |
| **3. The OS** | A retro desktop: draggable windows, a start menu, a clock, a working terminal. |
| **4. The PC inside the PC** | An icon that opens a smaller machine… which contains a smaller machine… three levels deep. |

---

## 📸 Screenshots

### The 3D desk — your way in
![The 3D desk landing scene](docs/screenshots/01-desk.jpg)

### The retro desktop
![The retro desktop with windows and a taskbar](docs/screenshots/02-desktop.jpg)

### Rich project pages
Each project opens its own window, with stats, highlights and a direct link to its repo.
![A featured project detail window](docs/screenshots/03-project.jpg)

### The PC inside the PC
A clean, Windows 11-style nested machine — a computer within the computer, within the computer.
![The nested Inner PC](docs/screenshots/04-innerpc.jpg)

---

## 🧩 What's inside the OS

- **About** — who I am, at a glance.
- **Projects** — a folder of project files; each opens a detailed pop-up with stats, highlights and a repo button. Featured work is pinned to the top.
- **Achievements** — a timeline, newest first.
- **Skills & Experience** — grouped and readable.
- **GitHub** — a **live** list of my public repositories, straight from the GitHub API, each a one-click link.
- **Terminal** — real commands: `help`, `about`, `projects`, `achievements`, `skills`, `open <name>`, `theme`, `clear`, `exit`.
- **Inner PC** — the easter egg: a nested mini-OS with a task manager, a build log, and a bug-squashing mini-game.

---

## 🛠️ Built with

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0b1120?logo=tailwindcss&logoColor=38bdf8)

- **Next.js** (static export — no server needed)
- **React + TypeScript**
- **React Three Fiber / three.js** for the 3D desk (fully procedural — no external 3D assets)
- **Tailwind CSS v4** + a small hand-written OS stylesheet
- **lucide-react** icons

---

## ➕ Add something new

All the content lives in a single file — [`content/portfolio.ts`](content/portfolio.ts). No components to touch.

```ts
// Add a project
{
  name: "My New Project",
  summary: "One line on what it does.",
  tags: ["TypeScript", "AI"],
  status: "Live",
  repo: "https://github.com/Evil-Shown/my-new-project",
  url: "https://my-new-project.app",   // optional live link
  featured: true,                       // optional: pin to top
  highlights: ["What I built", "What was hard"],   // optional
  stats: [{ label: "Users", value: "1.2k" }],      // optional
}
```

Edit the file, then:

```bash
git add content/portfolio.ts
git commit -m "Add My New Project"
git push
```

New repositories show up in the GitHub window **automatically** — no change needed.

---

## 🚀 Run it locally

```bash
npm install
npm run dev      # live preview at http://localhost:3000
npm run build    # static site exported to out/
```

The `out/` folder is a plain static site — drop it on Vercel, Netlify, GitHub Pages, or any static host.

---

<div align="center">

Built by **Damitha** · [github.com/Evil-Shown](https://github.com/Evil-Shown)

</div>
