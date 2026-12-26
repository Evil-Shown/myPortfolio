"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/content/portfolio";

const LINES = [
  "BIOS v2.6 ... memory check OK",
  "mounting /dev/portfolio ........ done",
  "starting network daemon ........ done",
  `loading profile: ${profile.handle}`,
  "decrypting workspace [##########] 100%",
  "handshake complete",
];
const TOTAL_CHARS = LINES.join("").length;
const TYPE_MS = 3400;
const GRANT_MS = 1000;

export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [chars, setChars] = useState(0);
  const granted = chars >= TOTAL_CHARS;
  const rain = useRef<HTMLCanvasElement>(null);
  const done = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onDoneRef.current();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  // Typing
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChars(TOTAL_CHARS);
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      const n = Math.min(TOTAL_CHARS, Math.floor(((performance.now() - start) / TYPE_MS) * TOTAL_CHARS));
      setChars(n);
      if (n >= TOTAL_CHARS) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!granted) return;
    const id = window.setTimeout(finish, GRANT_MS);
    return () => window.clearTimeout(id);
  }, [granted, finish]);

  // Faint matrix rain
  useEffect(() => {
    const canvas = rain.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let drops: number[] = [];
    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      drops = Array.from({ length: Math.ceil(canvas.width / 16) }, () => Math.random() * -40);
    };
    resize();
    window.addEventListener("resize", resize);
    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#5cf2a5";
    const id = window.setInterval(() => {
      // Fade the previous frame toward transparent
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      ctx.font = "14px monospace";
      drops.forEach((y, i) => {
        ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * 16, y * 16);
        drops[i] = y * 16 > canvas.height && Math.random() > 0.97 ? 0 : y + 1;
      });
    }, 60);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", resize);
    };
  }, []);

  let left = chars;
  const shown = LINES.map((line) => {
    const part = line.slice(0, Math.max(0, left));
    left -= line.length;
    return part;
  });

  return (
    <div className="absolute inset-0 bg-[var(--bg)] font-mono">
      <canvas ref={rain} aria-hidden className="absolute inset-0 h-full w-full opacity-15" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2px,rgba(0,0,0,0.18)_3px,transparent_4px)]"
      />
      <div className="relative flex h-full items-center justify-center p-4">
        <div className="w-full max-w-xl overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)] shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-[var(--line)] px-4 py-2 text-xs text-[var(--muted)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            <span className="ml-2">{profile.handle}@portfolio: ~</span>
          </div>
          <div aria-hidden className="min-h-64 space-y-1 p-4 text-xs leading-relaxed sm:p-6 sm:text-sm">
            {shown.map((text, i) =>
              text ? (
                <p key={i}>
                  <span className="text-[var(--accent)]">$ </span>
                  {text}
                </p>
              ) : null,
            )}
            {granted ? (
              <p className="pt-4 text-2xl font-bold tracking-[0.2em] text-[var(--accent)] [text-shadow:0_0_18px_var(--accent)]">
                ACCESS GRANTED
              </p>
            ) : (
              <span className="inline-block h-4 w-2 animate-pulse bg-[var(--accent)]" />
            )}
          </div>
          <p className="sr-only" role="status">
            {granted ? "Access granted" : "Loading portfolio"}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={finish}
        className="absolute bottom-5 right-5 rounded border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm text-[var(--text)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        Skip intro <span className="text-[var(--muted)]">(Enter / Esc)</span>
      </button>
    </div>
  );
}
