"use client";
import { useEffect, useRef, useState } from "react";
import { profile, projects, skills } from "@/content/portfolio";
import { sortedAchievements } from "./apps";

type Props = {
  apps: { id: string; title: string }[];
  open: (id: string) => void;
  close: () => void;
  toggleTheme: () => void;
};

const HELP = `help           this list
about          who is ${profile.name}
projects       list projects
achievements   list achievements
skills         list skills
open <name>    open an app or project
theme          toggle light / dark
clear          clear the screen
exit           close the terminal`;

export default function Terminal({ apps, open, close, toggleTheme }: Props) {
  const [lines, setLines] = useState<string[]>([`${profile.handle}-os terminal. Type "help".`]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines]);

  function run(raw: string) {
    const [cmd = "", ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    let out = "";
    switch (cmd.toLowerCase()) {
      case "": break;
      case "help": out = HELP; break;
      case "about": out = [profile.role, ...profile.about].join("\n"); break;
      case "projects": out = projects.map((p) => `• ${p.name} — ${p.summary}`).join("\n"); break;
      case "achievements": out = sortedAchievements().map((a) => `${a.date}  ${a.title}`).join("\n"); break;
      case "skills": out = skills.map((s) => `${s.group}: ${s.items.join(", ")}`).join("\n"); break;
      case "theme": toggleTheme(); out = "Theme toggled."; break;
      case "clear": setLines([]); return;
      case "exit": close(); return;
      case "sudo": out = "Nice try. This incident will be reported to nobody."; break;
      case "open": {
        const hit = arg && (apps.find((a) => a.id.toLowerCase() === arg || a.title.toLowerCase() === arg) ?? apps.find((a) => a.title.toLowerCase().includes(arg)));
        if (hit) { open(hit.id); out = `Opening ${hit.title}…`; }
        else out = `Usage: open <name>\nAvailable: ${apps.map((a) => a.title).join(", ")}`;
        break;
      }
      default: out = `${cmd}: command not found. Type "help".`;
    }
    setLines((l) => [...l, `> ${raw}`, ...(out ? [out] : [])]);
  }

  return (
    <div ref={box} className="os-term" onClick={() => { if (!window.getSelection()?.toString()) input.current?.focus(); }}>
      <div role="log" aria-live="polite">{lines.map((l, i) => <pre key={i}>{l}</pre>)}</div>
      <form style={{ display: "flex", gap: 8 }} onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) history.current.push(value);
        cursor.current = history.current.length;
        run(value);
        setValue("");
      }}>
        <span aria-hidden>&gt;</span>
        <input ref={input} aria-label="Terminal command" value={value} spellCheck={false} autoComplete="off" autoCapitalize="off"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + (e.key === "ArrowUp" ? -1 : 1)));
            setValue(history.current[cursor.current] ?? "");
          }} />
      </form>
    </div>
  );
}
