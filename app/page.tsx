"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import BootScreen from "@/components/BootScreen";
import Desktop from "@/components/os/Desktop";
import type { Theme } from "@/lib/types";

const DeskScene = dynamic(() => import("@/components/scene/DeskScene"), { ssr: false });

type Stage = "boot" | "desk" | "os";

export default function Home() {
  const [stage, setStage] = useState<Stage>("boot");
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") setTheme(saved);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      return next;
    });
  }, []);

  return (
    <main className="fixed inset-0 overflow-hidden">
      {stage === "boot" && <BootScreen onDone={() => setStage("desk")} />}
      {stage === "desk" && <DeskScene theme={theme} onEnter={() => setStage("os")} onToggleTheme={toggleTheme} />}
      {stage === "os" && <Desktop theme={theme} onExit={() => setStage("desk")} onToggleTheme={toggleTheme} />}
    </main>
  );
}
