"use client";
import { FileCode2, GitBranch, ExternalLink, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { achievements, education, experience, profile, projects, skills, type Project } from "@/content/portfolio";

export const githubUrl = `https://github.com/${profile.github}`;
export const sortedAchievements = () => [...achievements].sort((a, b) => b.date.localeCompare(a.date));

export function Tags({ items }: { items: string[] }) {
  return <div className="os-tags">{items.map((t) => <span key={t} className="os-tag">{t}</span>)}</div>;
}

export function About({ open }: { open: (id: string) => void }) {
  return (
    <>
      <h3>{profile.name}</h3>
      <p style={{ color: "var(--accent)", fontWeight: 700 }}>{profile.role}</p>
      <p className="os-muted">{profile.tagline}</p>
      {profile.about.map((p) => <p key={p}>{p}</p>)}
      <div className="os-tags">
        <button className="os-btn" onClick={() => open("projects")}>View projects</button>
        <button className="os-btn" onClick={() => open("contact")}>Get in touch</button>
      </div>
    </>
  );
}

export function Projects({ open }: { open: (id: string) => void }) {
  const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return (
    <>
      <p className="os-muted">C:\{profile.handle}\projects — {projects.length} item(s). Open a file for details.</p>
      <div className="os-projlist">
        {ordered.map((p) => (
          <button key={p.name} className={`os-proj${p.featured ? " os-proj--star" : ""}`} onClick={() => open(`project:${p.name}`)}>
            <span className="os-glyph" aria-hidden><FileCode2 /></span>
            <span className="os-proj-body">
              <span className="os-proj-head">
                {p.featured && <Star size={13} className="os-starmark" aria-hidden />}
                <strong>{p.name}</strong>
                {p.status && <span className="os-chip">{p.status}</span>}
              </span>
              <span className="os-proj-sum">{p.summary}</span>
              <Tags items={p.tags} />
            </span>
          </button>
        ))}
      </div>
      <h3 style={{ fontSize: 15, marginTop: 16 }}>On GitHub</h3>
      <RepoList />
    </>
  );
}

export function ProjectDetail({ project: p }: { project: Project }) {
  return (
    <>
      <div className="os-proj-title">
        {p.featured && <Star size={16} className="os-starmark" aria-hidden />}
        <h3 style={{ margin: 0 }}>{p.name}</h3>
      </div>
      <div className="os-proj-meta">
        {p.status && <span className="os-chip os-chip--on">● {p.status}</span>}
        {p.date && <span className="os-muted">{p.date}</span>}
      </div>
      <p>{p.summary}</p>
      {p.stats && p.stats.length > 0 && (
        <div className="os-stats">
          {p.stats.map((s) => (
            <div key={s.label} className="os-stat">
              <div className="os-stat-val">{s.value}</div>
              <div className="os-stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>
      )}
      {p.detail?.map((d) => <p key={d}>{d}</p>)}
      {p.highlights && p.highlights.length > 0 && (
        <>
          <h4 className="os-h4">Highlights</h4>
          <ul className="os-list">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </>
      )}
      <Tags items={p.tags} />
      <div className="os-tags" style={{ marginTop: 10 }}>
        {p.repo && <a className="os-btn" href={p.repo} target="_blank" rel="noreferrer"><GitBranch size={14} /> View repo</a>}
        {p.url && <a className="os-btn" href={p.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Live site</a>}
      </div>
    </>
  );
}

export function Achievements() {
  return (
    <ol className="os-time">
      {sortedAchievements().map((a) => (
        <li key={a.date + a.title}>
          <time className="os-muted" dateTime={a.date}>{a.date}</time>
          <h3 style={{ fontSize: 15 }}>{a.title}</h3>
          <div>{a.detail}</div>
          <Tags items={a.tags} />
        </li>
      ))}
    </ol>
  );
}

export function Skills() {
  return <>{skills.map((s) => <section key={s.group} className="os-card"><strong>{s.group}</strong><Tags items={s.items} /></section>)}</>;
}

export function Experience() {
  return (
    <>
      <h3 style={{ fontSize: 15 }}>Work</h3>
      {experience.map((e) => <section key={e.title} className="os-card"><strong>{e.title}</strong><div className="os-muted">{e.detail}</div></section>)}
      <h3 style={{ fontSize: 15, marginTop: 16 }}>Education</h3>
      {education.map((e) => <section key={e.title} className="os-card"><strong>{e.title}</strong><div className="os-muted">{e.detail}</div></section>)}
    </>
  );
}

export function Contact() {
  const links = [
    profile.email && { label: "Email", href: `mailto:${profile.email}`, text: profile.email },
    profile.linkedin && { label: "LinkedIn", href: profile.linkedin, text: profile.linkedin },
    { label: "GitHub", href: githubUrl, text: `github.com/${profile.github}` },
    profile.cvUrl && { label: "CV", href: profile.cvUrl, text: "Download CV" },
  ].filter((l): l is { label: string; href: string; text: string } => Boolean(l));
  return (
    <>
      <h3>Contact {profile.name}</h3>
      {links.map((l) => (
        <div key={l.label} className="os-card">
          <div className="os-muted">{l.label}</div>
          <a href={l.href} target="_blank" rel="noreferrer">{l.text}</a>
        </div>
      ))}
    </>
  );
}

type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number; fork: boolean; homepage: string | null };

// Shared between windows so reopening does not burn GitHub's hourly rate limit.
let repoCache: Repo[] | null = null;

export function GitHub() {
  return (
    <>
      <h3>@{profile.github}</h3>
      <p><a className="os-btn" href={githubUrl} target="_blank" rel="noreferrer"><GitBranch size={14} /> Open profile on GitHub</a></p>
      <RepoList />
    </>
  );
}

function RepoList() {
  const [repos, setRepos] = useState<Repo[] | null>(repoCache);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => { setError(""); setRepos(null); setAttempt((n) => n + 1); }, []);

  useEffect(() => {
    if (repoCache) return;
    const ctl = new AbortController();
    fetch(`https://api.github.com/users/${encodeURIComponent(profile.github)}/repos?sort=updated&per_page=100`, { signal: ctl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? "GitHub rate limit reached. Try again later." : `GitHub returned ${r.status}.`);
        return r.json() as Promise<Repo[]>;
      })
      .then((list) => { repoCache = list; setRepos(list); })
      .catch((e: Error) => { if (!ctl.signal.aborted) setError(e.message); });
    return () => ctl.abort();
  }, [attempt]);

  return (
    <div aria-live="polite">
      {error ? (
        <div className="os-card"><p>Could not load repositories. {error}</p><button className="os-btn" onClick={retry}>Retry</button></div>
      ) : !repos ? (
        <p className="os-muted">Loading repositories…</p>
      ) : repos.length === 0 ? (
        <p className="os-muted">No public repositories yet.</p>
      ) : (
        repos.map((r) => (
          <div key={r.id} className="os-card">
            <strong>{r.name}</strong>
            {r.description && <div>{r.description}</div>}
            <div className="os-muted">{[r.language, r.stargazers_count > 0 && `★ ${r.stargazers_count}`, r.fork && "fork"].filter(Boolean).join(" · ")}</div>
            <div className="os-tags">
              <a className="os-btn" href={r.html_url} target="_blank" rel="noreferrer" aria-label={`View ${r.name} code`}><GitBranch size={14} /> View repo</a>
              {r.homepage && /^https?:\/\//.test(r.homepage) && (
                <a className="os-btn" href={r.homepage} target="_blank" rel="noreferrer" aria-label={`Open ${r.name} live site`}><ExternalLink size={14} /> Live site</a>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
