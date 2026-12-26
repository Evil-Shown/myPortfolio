"use client";
import { useEffect, useState } from "react";

/** Accepts an Unsplash photo id or any full image URL. */
export const photo = (src: string, w = 900) =>
  /^(https?:)?\//.test(src) ? src : `https://images.unsplash.com/photo-${src}?w=${w}&q=70&auto=format&fit=crop`;

export const cover = (src = "1555066931-4365d14bab8c", w?: number) => ({ "--img": `url("${photo(src, w)}")` }) as React.CSSProperties;

/** Staggers the entrance animation of list items. */
export const stagger = (i: number) => ({ "--i": i }) as React.CSSProperties;

export function Hero({ image, icon, kicker, title, sub, children }: {
  image?: string; icon?: React.ReactNode; kicker: string; title: React.ReactNode; sub?: string; children?: React.ReactNode;
}) {
  return (
    <header className="pg-hero">
      <div className="pg-hero-img" style={cover(image, 1100)} aria-hidden />
      <div className="pg-hero-body">
        {icon && <span className="pg-hero-ico" aria-hidden>{icon}</span>}
        <p className="pg-kicker">{kicker}</p>
        <h3 className="pg-title">{title}</h3>
        {sub && <p className="pg-sub">{sub}</p>}
        {children}
      </div>
    </header>
  );
}

export function Heading({ icon, children, note }: { icon: React.ReactNode; children: React.ReactNode; note?: string }) {
  return (
    <div className="pg-head">
      <span className="pg-head-ico" aria-hidden>{icon}</span>
      <h4>{children}</h4>
      {note && <em>{note}</em>}
    </div>
  );
}

export function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(to);
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

/** Animated pipeline: connected nodes with a pulse travelling along the line. */
export function Flow({ steps }: { steps: string[] }) {
  return (
    <ol className="pg-flow">
      {steps.map((s, i) => (
        <li key={s} style={stagger(i)}>
          <span className="pg-node">{i + 1}</span>
          <span>{s}</span>
          {i < steps.length - 1 && (
            <svg viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden><line x1="0" y1="2" x2="100" y2="2" /></svg>
          )}
        </li>
      ))}
    </ol>
  );
}

const LOGOS: Record<string, string> = {
  "Python": "python", "Java": "openjdk", "TypeScript / JavaScript": "typescript", "TypeScript": "typescript", "JavaScript": "javascript",
  "Rust": "rust", "C": "c", "C++": "cplusplus", "C#": "dotnet", "Kotlin": "kotlin", "PHP": "php",
  "React.js": "react", "React": "react", "Three.js": "threedotjs", "Node.js": "nodedotjs", "Express.js": "express", "Express": "express",
  "Electron.js": "electron", "Electron": "electron", "Next.js": "nextdotjs", "Expo": "expo", "Stripe": "stripe",
  "Docker & Docker Compose": "docker", "Git / GitHub": "github", "Linux": "linux", "CI/CD": "githubactions",
  "MySQL": "mysql", "MongoDB": "mongodb", "Redis": "redis", "OpenCV": "opencv",
  "Kubernetes": "kubernetes", "AWS (CLF-C02 track)": "", "Terraform (SAA-C03 track)": "terraform",
};

export function Chip({ name }: { name: string }) {
  const slug = LOGOS[name] ?? LOGOS[name.split(" (")[0]];
  return (
    <span className="pg-chip">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {slug && <img src={`https://cdn.simpleicons.org/${slug}`} alt="" width={14} height={14} loading="lazy" />}
      {name}
    </span>
  );
}

export function Chips({ items }: { items: string[] }) {
  return <div className="pg-chips">{items.map((t) => <Chip key={t} name={t} />)}</div>;
}
