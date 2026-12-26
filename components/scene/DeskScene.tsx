"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { profile } from "@/content/portfolio";
import type { Theme } from "@/lib/types";
import { DeskModel, SCREEN } from "./DeskModel";

const DOLLY_SECONDS = 1.8;

function CameraRig({ entering, onArrive }: { entering: boolean; onArrive: () => void }) {
  const state = useRef({
    look: new THREE.Vector3(0, 0.7, 0),
    from: new THREE.Vector3(),
    fromLook: new THREE.Vector3(),
    to: new THREE.Vector3(),
    toLook: new THREE.Vector3(SCREEN.x, SCREEN.y, SCREEN.z),
    t: -1,
    placed: false,
    arrived: false,
  });

  useFrame(({ camera, size, pointer }, delta) => {
    const s = state.current;
    const aspect = size.width / size.height;
    const tan = Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov) / 2);

    if (entering) {
      if (s.t < 0) {
        s.t = 0;
        s.from.copy(camera.position);
        s.fromLook.copy(s.look);
      }
      // Distance at which the screen covers the viewport.
      const d = Math.min(SCREEN.h / 2 / tan, SCREEN.w / 2 / (tan * aspect)) * 0.98;
      s.to.set(SCREEN.x, SCREEN.y, SCREEN.z + d);
      s.t = Math.min(1, s.t + Math.min(delta, 0.05) / DOLLY_SECONDS);
      const k = s.t < 0.5 ? 4 * s.t ** 3 : 1 - (-2 * s.t + 2) ** 3 / 2;
      camera.position.lerpVectors(s.from, s.to, k);
      s.look.lerpVectors(s.fromLook, s.toLook, Math.min(1, k * 1.6));
      if (s.t >= 1 && !s.arrived) {
        s.arrived = true;
        onArrive();
      }
    } else {
      // Pull back on narrow screens so the PC stays in frame.
      const dist = Math.max(5.8, 1.45 / (tan * aspect));
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const px = still ? 0 : pointer.x;
      const py = still ? 0 : pointer.y;
      const target = new THREE.Vector3(px * 0.55, 0.7 + dist * 0.24 + py * 0.25, dist);
      if (!s.placed) {
        s.placed = true;
        camera.position.copy(target);
      } else camera.position.lerp(target, 1 - Math.exp(-delta * 4));
    }
    camera.lookAt(s.look);
  });

  return null;
}

class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const BUTTON =
  "pointer-events-auto rounded-full border px-5 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

export default function DeskScene({ theme, onEnter, onToggleTheme }: { theme: Theme; onEnter: () => void; onToggleTheme: () => void }) {
  const [webgl, setWebgl] = useState(true);
  const [entering, setEntering] = useState(false);
  const entered = useRef(false);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  useEffect(() => setWebgl(hasWebGL()), []);

  const arrive = useCallback(() => {
    if (entered.current) return;
    entered.current = true;
    onEnterRef.current();
  }, []);

  const enter = useCallback(() => {
    if (!webgl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) arrive();
    else setEntering(true);
  }, [webgl, arrive]);

  // Safety net if frames stall (for example in a background tab).
  useEffect(() => {
    if (!entering) return;
    const id = window.setTimeout(arrive, (DOLLY_SECONDS + 1.5) * 1000);
    return () => window.clearTimeout(id);
  }, [entering, arrive]);

  return (
    <div className="absolute inset-0 bg-[var(--bg)]">
      {webgl ? (
        <CanvasBoundary onError={() => setWebgl(false)}>
          <Canvas shadows="percentage" dpr={[1, 1.75]} camera={{ fov: 40, near: 0.05, far: 50, position: [0, 2.2, 5.4] }} aria-hidden>
            <CameraRig entering={entering} onArrive={arrive} />
            <DeskModel theme={theme} onEnter={enter} active={!entering} />
          </Canvas>
        </CanvasBoundary>
      ) : (
        <p className="flex h-full items-center justify-center p-8 text-center text-[var(--muted)]">
          The 3D desk isn&apos;t available on this device. Use the Enter button below.
        </p>
      )}

      <div
        className={`pointer-events-none absolute inset-0 flex flex-col justify-between p-5 transition-opacity duration-500 sm:p-8 ${entering ? "opacity-0" : "opacity-100"}`}
        inert={entering}
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{profile.name}</h1>
            <p className="mt-1 font-mono text-sm text-[var(--accent)]">{profile.role}</p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className={`${BUTTON} border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]`}
          >
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>
        </header>
        <footer className="flex flex-col items-center gap-3 text-center">
          <p className="rounded-full bg-[var(--surface)]/80 px-4 py-1.5 text-xs text-[var(--muted)] backdrop-blur">
            {webgl ? "Click or tap the old PC to step inside" : "Step inside to see the work"}
          </p>
          <button type="button" onClick={enter} className={`${BUTTON} border-transparent bg-[var(--accent)] text-[var(--bg)] hover:brightness-110`}>
            Enter →
          </button>
        </footer>
      </div>
    </div>
  );
}
