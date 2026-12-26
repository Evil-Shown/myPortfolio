"use client";
import {
  ArrowRight, Award, BookOpen, Bot, Boxes, Braces, Briefcase, Check, Code2, Copy, Cpu, Database, Download, ExternalLink, FileText, GitBranch,
  GraduationCap, Layers, Link2, Mail, MapPin, Rocket, Send, ShieldCheck, Sparkles, Star, Trophy, Wrench, Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { achievements, education, experience, profile, projects, skills, type Job, type Project } from "@/content/portfolio";
import { Chips, CountUp, cover, Flow, Heading, Hero, stagger } from "./ui";

export const githubUrl = `https://github.com/${profile.github}`;
const avatar = `https://github.com/${profile.github}.png?size=200`;
export const sortedAchievements = () => [...achievements].sort((a, b) => b.date.localeCompare(a.date));

const prettyDate = (d: string) =>
  new Date(d.length === 7 ? `${d}-01` : d).toLocaleDateString("en-GB", { year: "numeric", month: "short", ...(d.length > 7 && { day: "numeric" }) });

export function About({ open }: { open: (id: string) => void }) {
  const figures = [
    { n: projects.length, label: "projects", icon: <Layers /> },
    { n: skills[0]?.items.length ?? 0, label: "languages", icon: <Braces /> },
    { n: 3, label: "R&D systems built solo", icon: <Rocket /> },
  ];
  // Headings line up with the paragraphs in profile.about.
  const chapters = [
    { title: "Studying", icon: <GraduationCap /> },
    { title: "Right now", icon: <Bot /> },
    { title: "Before that", icon: <Rocket /> },
    { title: "Next up", icon: <Sparkles /> },
  ];
  return (
    <div className="pg">
      <Hero image="1451187580459-43490279c0fa" kicker={profile.role} title={<>Hi, I&apos;m <span className="pg-grad">{profile.name}</span></>} sub={profile.tagline}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pg-avatar" src={avatar} alt={`${profile.name}'s GitHub avatar`} width={76} height={76} />
        <div className="pg-actions">
          <button className="pg-btn pg-btn--main" onClick={() => open("projects")}>View projects <ArrowRight /></button>
          <button className="pg-btn pg-btn--glass" onClick={() => open("contact")}><Send /> Get in touch</button>
        </div>
      </Hero>

      <div className="pg-figures">
        {figures.map((f, i) => (
          <div key={f.label} className="pg-figure pg-rise" style={stagger(i)}>
            <span aria-hidden>{f.icon}</span>
            <strong><CountUp to={f.n} /></strong>
            <small>{f.label}</small>
          </div>
        ))}
      </div>

      <Heading icon={<BookOpen />} note="the short version">My story</Heading>
      <div className="pg-grid">
        {profile.about.map((p, i) => (
          <article key={p} className="pg-card pg-rise" style={stagger(i)}>
            <span className="pg-badge" aria-hidden>{chapters[i]?.icon ?? <Sparkles />}</span>
            <h5>{chapters[i]?.title ?? "More"}</h5>
            <p>{p}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function Projects({ open }: { open: (id: string) => void }) {
  const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return (
    <div className="pg">
      <Hero image="1555066931-4365d14bab8c" icon={<Boxes />} kicker={`C:\\${profile.handle}\\projects`} title="Things I've built" sub="Firmware, computer vision, streaming and more. Open any card for the full story." />
      <div className="pg-grid">
        {ordered.map((p, i) => (
          <button key={p.name} className={`pg-proj pg-rise${p.featured ? " pg-proj--star" : ""}`} style={stagger(i)} onClick={() => open(`project:${p.name}`)}>
            <span className="pg-cover" style={cover(p.image, 700)}>
              {p.featured && <span className="pg-flag"><Star /> Featured</span>}
              {p.status && <span className="pg-status">{p.status}</span>}
            </span>
            <span className="pg-proj-body">
              <strong>{p.name}</strong>
              <span className="pg-clamp">{p.summary}</span>
              <Chips items={p.tags} />
              <span className="pg-more">Read more <ArrowRight /></span>
            </span>
          </button>
        ))}
      </div>
      <Heading icon={<GitBranch />} note="straight from the API">On GitHub</Heading>
      <RepoList />
    </div>
  );
}

const STAT_ICONS = [<Zap key="z" />, <Code2 key="c" />, <FileText key="f" />, <ShieldCheck key="s" />, <Cpu key="u" />, <Award key="a" />];

export function ProjectDetail({ project: p }: { project: Project }) {
  return (
    <div className="pg">
      <Hero image={p.image} kicker={[p.status, p.date && prettyDate(p.date)].filter(Boolean).join("  ·  ") || "Project"} title={p.name}>
        <div className="pg-actions">
          {p.repo && <a className="pg-btn pg-btn--main" href={p.repo} target="_blank" rel="noreferrer"><GitBranch /> View repo</a>}
          {p.url && <a className="pg-btn pg-btn--glass" href={p.url} target="_blank" rel="noreferrer"><ExternalLink /> Live site</a>}
        </div>
      </Hero>
      <p className="pg-lead">{p.summary}</p>
      <Chips items={p.tags} />

      {!!p.stats?.length && (
        <div className="pg-stats">
          {p.stats.map((s, i) => (
            <div key={s.label} className="pg-card pg-rise" style={stagger(i)}>
              <span className="pg-badge" aria-hidden>{STAT_ICONS[i % STAT_ICONS.length]}</span>
              <strong>{s.value}</strong>
              <small>{s.label}</small>
            </div>
          ))}
        </div>
      )}

      {!!p.steps?.length && (<><Heading icon={<Zap />}>How it flows</Heading><Flow steps={p.steps} /></>)}

      {!!p.detail?.length && (
        <>
          <Heading icon={<BookOpen />} note="background">The story</Heading>
          {p.detail.map((d) => <p key={d} className="pg-prose">{d}</p>)}
        </>
      )}

      {!!p.highlights?.length && (
        <>
          <Heading icon={<Sparkles />} note="what I did">Highlights</Heading>
          <ol className="pg-steps">
            {p.highlights.map((h, i) => <li key={h} className="pg-card pg-rise" style={stagger(i)}>{h}</li>)}
          </ol>
        </>
      )}
    </div>
  );
}

export function Achievements() {
  return (
    <div className="pg">
      <Hero image="1518770660439-4636190af475" icon={<Trophy />} kicker="Milestones" title="Achievements" sub="Moments I'm proud of, newest first." />
      <ol className="pg-timeline">
        {sortedAchievements().map((a, i) => (
          <li key={a.date + a.title} className="pg-rise" style={stagger(i)}>
            <span className="pg-dot pg-dot--gold" aria-hidden><Award /></span>
            <article className="pg-card">
              <time className="pg-date" dateTime={a.date}>{prettyDate(a.date)}</time>
              <h5>{a.title}</h5>
              <p>{a.detail}</p>
              <Chips items={a.tags} />
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

const SKILL_ICONS: Record<string, React.ReactNode> = {
  "Languages": <Code2 />, "Frameworks": <Layers />, "DevOps & Tools": <Wrench />,
  "Data & Computer Vision": <Database />, "AI / ML": <Bot />, "In progress": <Rocket />,
};

export function Skills() {
  return (
    <div className="pg">
      <Hero image="1677442136019-21780ecad995" icon={<Wrench />} kicker="Toolbox" title="Skills & tools" sub="What I reach for when I build and ship." />
      <div className="pg-grid">
        {skills.map((s, i) => (
          <section key={s.group} className={`pg-card pg-rise${s.group === "In progress" ? " pg-card--wip" : ""}`} style={stagger(i)}>
            <div className="pg-card-top">
              <span className="pg-badge" aria-hidden>{SKILL_ICONS[s.group] ?? <Sparkles />}</span>
              <h5>{s.group}</h5>
              <em>{s.items.length}</em>
            </div>
            <Chips items={s.items} />
            {s.group === "In progress" && <div className="pg-loading" aria-hidden />}
          </section>
        ))}
      </div>
    </div>
  );
}

function Jobs({ items, icon }: { items: Job[]; icon: React.ReactNode }) {
  return (
    <ol className="pg-timeline">
      {items.map((e, i) => (
        <li key={e.title} className="pg-rise" style={stagger(i)}>
          <span className="pg-dot" aria-hidden>{icon}</span>
          <article className="pg-card">
            {e.period && <span className="pg-date">{e.period}</span>}
            <h5>{e.title}</h5>
            {e.org && <em className="pg-org">{e.org}</em>}
            {e.place && <small className="pg-place"><MapPin /> {e.place}</small>}
            <p>{e.detail}</p>
          </article>
        </li>
      ))}
    </ol>
  );
}

export function Experience() {
  return (
    <div className="pg">
      <Hero image="1497366216548-37526070297c" icon={<Briefcase />} kicker="Journey" title="Experience" sub="Where I've worked and what I've studied." />
      <Heading icon={<Briefcase />}>Work</Heading>
      <Jobs items={experience} icon={<Briefcase />} />
      <Heading icon={<GraduationCap />}>Education</Heading>
      <Jobs items={education} icon={<GraduationCap />} />
    </div>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const links = [
    profile.email && { label: "Email", href: `mailto:${profile.email}`, text: profile.email, icon: <Mail />, tint: "#f43f5e" },
    profile.linkedin && { label: "LinkedIn", href: profile.linkedin, text: profile.linkedin.replace(/^https?:\/\/(www\.)?/, ""), icon: <Link2 />, tint: "#0a66c2" },
    { label: "GitHub", href: githubUrl, text: `github.com/${profile.github}`, icon: <GitBranch />, tint: "#8b5cf6" },
    profile.cvUrl && { label: "CV", href: profile.cvUrl, text: "Download CV", icon: <Download />, tint: "#10b981" },
  ].filter((l): l is Exclude<typeof l, "" | false> => Boolean(l));
  return (
    <div className="pg">
      <Hero image="1451187580459-43490279c0fa" icon={<Send />} kicker="Say hello" title="Let's talk" sub="Roles, projects or a good technical problem." />
      <div className="pg-links">
        {links.map((l, i) => (
          <a key={l.label} className="pg-link pg-rise" style={{ ...stagger(i), "--tint": l.tint } as React.CSSProperties} href={l.href} target="_blank" rel="noreferrer">
            <span className="pg-link-ico" aria-hidden>{l.icon}</span>
            <span><strong>{l.label}</strong><small>{l.text}</small></span>
            <ArrowRight className="pg-go" aria-hidden />
          </a>
        ))}
      </div>
      {profile.email && (
        <button className="pg-btn" onClick={() => navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => setCopied(false))}>
          {copied ? <><Check /> Email copied</> : <><Copy /> Copy email address</>}
        </button>
      )}
    </div>
  );
}

type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number; fork: boolean; homepage: string | null };

// Shared between windows so reopening does not burn GitHub's hourly rate limit.
let repoCache: Repo[] | null = null;

export function GitHub() {
  return (
    <div className="pg">
      <Hero image="1504639725590-34d0984388bd" kicker="Open source" title={`@${profile.github}`} sub="Live list of my public repositories.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pg-avatar" src={avatar} alt={`${profile.name}'s GitHub avatar`} width={76} height={76} />
        <div className="pg-actions">
          <a className="pg-btn pg-btn--main" href={githubUrl} target="_blank" rel="noreferrer"><GitBranch /> Open profile</a>
        </div>
      </Hero>
      <RepoList />
    </div>
  );
}

const LANG: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5", Java: "#b07219", Rust: "#dea584", "C#": "#178600",
  C: "#8a8f98", "C++": "#f34b7d", PHP: "#4f5d95", HTML: "#e34c26", CSS: "#663399", Kotlin: "#a97bff", PowerShell: "#2b7bd6",
};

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
        <div className="pg-card"><p>Could not load repositories. {error}</p><button className="pg-btn" onClick={retry}>Retry</button></div>
      ) : !repos ? (
        <div className="pg-grid" aria-label="Loading repositories">{[0, 1, 2, 3].map((n) => <div key={n} className="pg-card pg-skel" />)}</div>
      ) : repos.length === 0 ? (
        <p className="os-muted">No public repositories yet.</p>
      ) : (
        <div className="pg-grid">
          {repos.map((r, i) => (
            <div key={r.id} className="pg-card pg-repo pg-rise" style={stagger(Math.min(i, 10))}>
              <div className="pg-card-top">
                <span className="pg-badge" aria-hidden><GitBranch /></span>
                <h5>{r.name}</h5>
              </div>
              {r.description && <p className="pg-clamp">{r.description}</p>}
              <div className="pg-meta">
                {r.language && <span><i style={{ background: LANG[r.language] ?? "var(--accent)" }} />{r.language}</span>}
                {r.stargazers_count > 0 && <span><Star /> {r.stargazers_count}</span>}
                {r.fork && <span>fork</span>}
              </div>
              <div className="pg-actions">
                <a className="pg-btn" href={r.html_url} target="_blank" rel="noreferrer" aria-label={`View ${r.name} code`}><Code2 /> Code</a>
                {r.homepage && /^https?:\/\//.test(r.homepage) && (
                  <a className="pg-btn" href={r.homepage} target="_blank" rel="noreferrer" aria-label={`Open ${r.name} live site`}><ExternalLink /> Live</a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
