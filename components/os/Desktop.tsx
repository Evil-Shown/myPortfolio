"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile, projects } from "@/content/portfolio";
import type { Theme } from "@/lib/types";
import { About, Achievements, Contact, Experience, GitHub, ProjectDetail, Projects, Skills } from "./apps";
import MiniPC from "./MiniPC";
import Terminal from "./Terminal";
import { UserRound, FolderKanban, Trophy, Wrench, Briefcase, Mail, GitBranch, SquareTerminal, MonitorCog, FileCode2 } from "lucide-react";
import Window, { type Win } from "./Window";
import "./os.css";
import "./pages.css";

const APPS = [
  { id: "about", title: "About Me", glyph: <UserRound />, tint: "#6366f1", w: 720, h: 580 },
  { id: "projects", title: "Projects", glyph: <FolderKanban />, tint: "#f59e0b", w: 740, h: 580 },
  { id: "achievements", title: "Achievements", glyph: <Trophy />, tint: "#eab308", w: 640, h: 540 },
  { id: "skills", title: "Skills", glyph: <Wrench />, tint: "#10b981", w: 700, h: 570 },
  { id: "experience", title: "Experience", glyph: <Briefcase />, tint: "#f43f5e", w: 660, h: 560 },
  { id: "contact", title: "Contact", glyph: <Mail />, tint: "#06b6d4", w: 560, h: 540 },
  { id: "github", title: "GitHub", glyph: <GitBranch />, tint: "#8b5cf6", w: 700, h: 560 },
  { id: "terminal", title: "Terminal", glyph: <SquareTerminal />, tint: "#334155", w: 580, h: 380 },
  { id: "pc", title: "Inner PC", glyph: <MonitorCog />, tint: "#0ea5e9", w: 640, h: 580 },
];

const meta = (id: string) =>
  APPS.find((a) => a.id === id) ??
  { id, title: id.replace(/^project:/, ""), glyph: <FileCode2 />, tint: "#f59e0b", w: 700, h: 580 };

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <time style={{ padding: "0 8px", whiteSpace: "nowrap" }}>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>;
}

export default function Desktop({ theme, onExit, onToggleTheme }: { theme: Theme; onExit: () => void; onToggleTheme: () => void }) {
  const [wins, setWins] = useState<Win[]>([]);
  const [menu, setMenu] = useState(false);
  const z = useRef(1);
  const desk = useRef<HTMLDivElement>(null);
  const startBtn = useRef<HTMLButtonElement>(null);

  const open = useCallback((id: string) => {
    setMenu(false);
    const nz = ++z.current;
    const area = desk.current;
    setWins((all) => {
      if (all.some((w) => w.id === id)) return all.map((w) => (w.id === id ? { ...w, z: nz, min: false } : w));
      const { w, h } = meta(id);
      const step = (all.length % 6) * 28;
      const x = Math.max(0, Math.min(230 + step, (area?.clientWidth ?? 800) - w));
      const y = Math.max(0, Math.min(24 + step, (area?.clientHeight ?? 600) - h));
      return [...all, { id, x, y, z: nz, min: false, max: false }];
    });
  }, []);

  const close = useCallback((id: string) => setWins((all) => all.filter((w) => w.id !== id)), []);
  const patch = (id: string, p: Partial<Win>) => setWins((all) => all.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const focus = (id: string) =>
    setWins((all) => {
      if (all.every((w) => w.id === id || w.z < (all.find((v) => v.id === id)?.z ?? 0))) return all;
      const nz = ++z.current;
      return all.map((w) => (w.id === id ? { ...w, z: nz } : w));
    });

  const topId = wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]?.id;

  useEffect(() => { open("about"); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menu) { setMenu(false); startBtn.current?.focus(); }
      else if (topId) close(topId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, topId, close]);

  const openable = [...APPS, ...projects.map((p) => meta(`project:${p.name}`))];

  function content(id: string) {
    switch (id) {
      case "about": return <About open={open} />;
      case "projects": return <Projects open={open} />;
      case "achievements": return <Achievements />;
      case "skills": return <Skills />;
      case "experience": return <Experience />;
      case "contact": return <Contact />;
      case "github": return <GitHub />;
      case "terminal": return <Terminal apps={openable} open={open} close={() => close("terminal")} toggleTheme={onToggleTheme} />;
      case "pc": return <MiniPC open={open} />;
      default: {
        const project = projects.find((p) => `project:${p.name}` === id);
        return project ? <ProjectDetail project={project} /> : null;
      }
    }
  }

  return (
    <div className="os-room">
      <div className="os-case">
        <div className="os-screen">
          <div ref={desk} className="os-desk" onPointerDown={() => setMenu(false)}>
            <nav className="os-icons" aria-label="Desktop icons">
              {APPS.map((a) => (
                <button key={a.id} className="os-icon" onClick={() => open(a.id)}>
                  <span className="os-glyph" style={{ "--tint": a.tint } as React.CSSProperties} aria-hidden>{a.glyph}</span>
                  {a.title}
                </button>
              ))}
            </nav>
            {wins.map((w) => {
              const m = meta(w.id);
              return (
                <Window key={w.id} win={w} title={m.title} icon={m.glyph} width={m.w} height={m.h} top={w.id === topId} flush={w.id === "terminal"}
                  onFocus={() => focus(w.id)} onClose={() => close(w.id)} onChange={(p) => patch(w.id, p)}>
                  {content(w.id)}
                </Window>
              );
            })}
          </div>

          <footer className="os-bar">
            {menu && (
              <div className="os-menu" id="os-start-menu">
                <header><strong>{profile.name}</strong><div className="os-muted">{profile.role}</div></header>
                {APPS.map((a) => <button key={a.id} className="os-row" onClick={() => open(a.id)}><span aria-hidden>{a.glyph}</span>{a.title}</button>)}
                <hr style={{ borderColor: "var(--line)" }} />
                <button className="os-row" onClick={onToggleTheme}><span aria-hidden>◐</span>{theme === "dark" ? "Light" : "Dark"} theme</button>
                <button className="os-row" onClick={onExit}><span aria-hidden>⏻</span>Shut down</button>
              </div>
            )}
            <button ref={startBtn} className="os-start" aria-expanded={menu} aria-controls="os-start-menu" onClick={() => setMenu((m) => !m)}>start</button>
            <div className="os-tasks">
              {wins.map((w) => (
                <button key={w.id} className="os-task" aria-pressed={w.id === topId}
                  onClick={() => (w.id === topId ? patch(w.id, { min: true }) : open(w.id))}>
                  {meta(w.id).title}
                </button>
              ))}
            </div>
            <button className="os-ctl" style={{ color: "var(--text)", borderColor: "var(--line)", background: "none" }} aria-label="Toggle theme" onClick={onToggleTheme}>◐</button>
            <Clock />
          </footer>
        </div>
        <div className="os-chin">
          <span>{profile.handle.toUpperCase()}-VISION 17</span>
          <button onClick={onExit} aria-label="Shut down" style={{ background: "none", border: 0, color: "inherit", font: "inherit", cursor: "pointer" }}><span className="os-led" />POWER ⏻</button>
        </div>
      </div>
      <div className="os-foot" />
    </div>
  );
}
