"use client";
import { useEffect, useRef } from "react";

export type Win = { id: string; x: number; y: number; z: number; min: boolean; max: boolean };

type Props = {
  win: Win;
  title: string;
  icon?: React.ReactNode;
  width: number;
  height: number;
  top: boolean;
  flush?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onChange: (patch: Partial<Win>) => void;
  children: React.ReactNode;
};

export default function Window({ win, title, icon, width, height, top, flush, onFocus, onClose, onChange, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (top && !win.min && !ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true });
  }, [top, win.min]);

  return (
    <section
      ref={ref}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      data-top={top}
      className="os-win"
      onPointerDown={onFocus}
      onFocus={onFocus}
      style={{
        display: win.min ? "none" : undefined,
        zIndex: win.z,
        left: win.max ? 0 : win.x,
        top: win.max ? 0 : win.y,
        width: win.max ? "100%" : `min(${width}px, 100%)`,
        height: win.max ? "100%" : `min(${height}px, 100%)`,
      }}
    >
      <div
        className="os-title"
        onDoubleClick={() => onChange({ max: !win.max })}
        onPointerDown={(e) => {
          if (win.max || (e.target as HTMLElement).closest("button")) return;
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const area = ref.current?.parentElement;
          if (!drag.current || !area) return;
          onChange({
            x: Math.max(80 - width, Math.min(area.clientWidth - 80, e.clientX - drag.current.dx)),
            y: Math.max(0, Math.min(area.clientHeight - 34, e.clientY - drag.current.dy)),
          });
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        {icon}
        <h2>{title}</h2>
        <button className="os-ctl" aria-label={`Minimise ${title}`} onClick={(e) => { e.stopPropagation(); onChange({ min: true }); }}>–</button>
        <button className="os-ctl os-max" aria-label={`Maximise ${title}`} onClick={() => onChange({ max: !win.max })}>□</button>
        <button className="os-ctl" aria-label={`Close ${title}`} onClick={(e) => { e.stopPropagation(); onClose(); }}>✕</button>
      </div>
      <div className="os-body" style={flush ? { padding: 0 } : undefined}>{children}</div>
    </section>
  );
}
