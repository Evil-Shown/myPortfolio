"use client";
import { Activity, Bug, Cpu, MonitorCog, RotateCcw, ScrollText, Send, Trophy, Wifi, X } from "lucide-react";
import { useState } from "react";
import { profile, projects, skills } from "@/content/portfolio";
import { Chips, photo } from "./ui";

function BugHunt() {
  const [score, setScore] = useState(0);
  const [pos, setPos] = useState({ x: 45, y: 40 });
  const won = score >= 10;
  return (
    <>
      <div className="mini-score">
        <span>Bugs squashed <strong aria-live="polite">{score}</strong> / 10</span>
        <button className="pg-btn" onClick={() => setScore(0)}><RotateCcw /> Reset</button>
      </div>
      <div className="mini-meter"><i style={{ width: `${Math.min(score, 10) * 10}%` }} /></div>
      <div className="os-bug">
        {won ? (
          <p className="mini-win"><Trophy /> <em>Ship it!</em></p>
        ) : (
          <button aria-label="Squash the bug" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            onClick={() => { setScore(score + 1); setPos({ x: Math.random() * 85, y: Math.random() * 72 }); }}><Bug /></button>
        )}
      </div>
    </>
  );
}

type File = { name: string; glyph: React.ReactNode; tint: string; body: React.ReactNode };

function files(level: number, open: (id: string) => void): File[] {
  if (level === 1) return [
    { name: "readme.txt", glyph: <ScrollText />, tint: "#3b82f6", body: (
      <>
        <h5>Welcome, explorer</h5>
        <p><em>You found the PC inside the PC.</em> It runs the things that did not fit on the big one. There is another computer in here…</p>
      </>
    ) },
    { name: "taskmgr", glyph: <Activity />, tint: "#10b981", body: (
      <>
        <h5>Running processes</h5>
        {skills.map((s, i) => (
          <details key={s.group} className="mini-proc" open={i === 0}>
            <summary><span>{s.group}</span><span className="pid">PID {101 + i * 7}</span><span className="mini-wave" aria-hidden><i /><i /><i /><i /><i /></span></summary>
            <Chips items={s.items} />
          </details>
        ))}
      </>
    ) },
  ];
  if (level === 2) return [
    { name: "build.log", glyph: <ScrollText />, tint: "#8b5cf6", body: (
      <pre className="mini-log">
        {["[ok] Next.js static export", "[ok] TypeScript", "[ok] Tailwind CSS", `[ok] ${projects.length} project(s) mounted`, "[??] one more machine detected"].map((l, i) => (
          <span key={l} style={{ animationDelay: `${i * 0.35}s` }}>{l}{"\n"}</span>
        ))}
      </pre>
    ) },
    { name: "bughunt.exe", glyph: <Bug />, tint: "#ef4444", body: <BugHunt /> },
  ];
  return [
    { name: "core.txt", glyph: <Cpu />, tint: "#f59e0b", body: (
      <>
        <h5>You reached the bottom.</h5>
        <p>No more computers, just the person who built them.</p>
        <p><em>{profile.tagline}</em></p>
        <button className="pg-btn pg-btn--main" onClick={() => open("contact")}><Send /> Say hello to {profile.name}</button>
      </>
    ) },
  ];
}

const WALLPAPERS = ["1451187580459-43490279c0fa", "1558494949-ef010cbdcc31", "1518770660439-4636190af475"];

export default function MiniPC({ level = 1, open }: { level?: number; open: (id: string) => void }) {
  const [active, setActive] = useState<string | null>(null);
  const list = files(level, open);
  const file = list.find((f) => f.name === active);
  const icons = [...list, ...(level < 3 ? [{ name: "Tiny PC", glyph: <MonitorCog />, tint: "#06b6d4" }] : [])];
  return (
    <div className="os-mini pg-mini">
      <div className="os-mini-bar">
        <span className="os-mini-dot" aria-hidden /><span className="os-mini-dot" aria-hidden /><span className="os-mini-dot" aria-hidden />
        <span className="os-mini-name">MICRO-{level}</span>
        <span className="mini-depth" aria-label={`Level ${level} of 3`}>{[1, 2, 3].map((n) => <i key={n} data-on={n <= level} />)}</span>
        <Wifi className="mini-wifi" aria-hidden />
        <span className="os-mini-badge">level {level} / 3</span>
      </div>
      <div className="os-mini-screen" style={{ "--img": `url("${photo(WALLPAPERS[level - 1], 700)}")` } as React.CSSProperties}>
        <div className="os-mini-apps">
          {icons.map((f) => (
            <button key={f.name} className="os-mini-app" aria-pressed={active === f.name} onClick={() => setActive(active === f.name ? null : f.name)}>
              <span className="os-mini-ico" style={{ "--tint": f.tint } as React.CSSProperties} aria-hidden>{f.glyph}</span>
              <span>{f.name}</span>
            </button>
          ))}
        </div>
        {file && (
          <div key={file.name} className="os-mini-card">
            <div className="mini-card-bar"><span aria-hidden>{file.glyph}</span><strong>{file.name}</strong><button aria-label={`Close ${file.name}`} onClick={() => setActive(null)}><X /></button></div>
            <div className="mini-card-body">{file.body}</div>
          </div>
        )}
        {active === "Tiny PC" && <MiniPC level={level + 1} open={open} />}
      </div>
    </div>
  );
}
