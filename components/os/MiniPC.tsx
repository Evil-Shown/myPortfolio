"use client";
import { ScrollText, Activity, Bug, Cpu, MonitorCog } from "lucide-react";
import { useState } from "react";
import { profile, projects, skills } from "@/content/portfolio";

function BugHunt() {
  const [score, setScore] = useState(0);
  const [pos, setPos] = useState({ x: 45, y: 40 });
  return (
    <>
      <p>Bugs squashed: <strong aria-live="polite">{score}</strong>{score >= 10 && " — ship it!"}</p>
      <div className="os-bug">
        <button aria-label="Squash the bug" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          onClick={() => { setScore(score + 1); setPos({ x: Math.random() * 85, y: Math.random() * 75 }); }}>🐞</button>
      </div>
    </>
  );
}

type File = { name: string; glyph: React.ReactNode; body: React.ReactNode };

function files(level: number, open: (id: string) => void): File[] {
  if (level === 1) return [
    { name: "readme.txt", glyph: <ScrollText />, body: <p>You found the PC inside the PC. It runs the things that did not fit on the big one. There is another computer in here…</p> },
    { name: "taskmgr", glyph: <Activity />, body: (
      <>
        <p>Running processes:</p>
        {skills.flatMap((s) => s.items).map((s, i) => <div key={s} style={{ display: "flex", justifyContent: "space-between", fontFamily: "monospace" }}><span>{s}</span><span className="os-muted">PID {101 + i * 7}</span></div>)}
      </>
    ) },
  ];
  if (level === 2) return [
    { name: "build.log", glyph: <ScrollText />, body: <p style={{ fontFamily: "monospace" }}>[ok] Next.js static export<br />[ok] TypeScript<br />[ok] Tailwind CSS<br />[ok] {projects.length} project(s) mounted<br />[??] one more machine detected</p> },
    { name: "bughunt.exe", glyph: <Bug />, body: <BugHunt /> },
  ];
  return [
    { name: "core.txt", glyph: <Cpu />, body: (
      <>
        <p><strong>You reached the bottom.</strong> No more computers, just the person who built them.</p>
        <p>{profile.tagline}</p>
        <button className="os-btn" onClick={() => open("contact")}>Say hello to {profile.name}</button>
      </>
    ) },
  ];
}

export default function MiniPC({ level = 1, open }: { level?: number; open: (id: string) => void }) {
  const [active, setActive] = useState<string | null>(null);
  const list = files(level, open);
  const file = list.find((f) => f.name === active);
  const deeper = level < 3;
  return (
    <div className="os-mini">
      <div className="os-mini-screen">
        <div className="os-muted" style={{ marginBottom: 6 }}>machine level {level} of 3</div>
        <div className="os-grid">
          {list.map((f) => <button key={f.name} className="os-icon" aria-pressed={active === f.name} onClick={() => setActive(active === f.name ? null : f.name)}><span className="os-glyph" aria-hidden>{f.glyph}</span>{f.name}</button>)}
          {deeper && <button className="os-icon" aria-expanded={active === "pc"} onClick={() => setActive(active === "pc" ? null : "pc")}><span className="os-glyph" aria-hidden><MonitorCog /></span>Tiny PC</button>}
        </div>
        {file && <div className="os-card">{file.body}</div>}
        {active === "pc" && <MiniPC level={level + 1} open={open} />}
      </div>
      <div style={{ font: "600 10px monospace", padding: "4px 2px" }}><span className="os-led" />MICRO-{level}</div>
    </div>
  );
}
