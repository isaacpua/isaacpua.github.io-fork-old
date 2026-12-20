import { useEffect, useState, type ReactNode } from 'react';
import { FaGithub, FaLinkedin, FaStar, FaCodeBranch } from 'react-icons/fa';
import { SiLeetcode } from 'react-icons/si';
import {
  FiArrowUpRight,
  FiFileText,
  FiMoon,
  FiSun,
  FiMapPin,
} from 'react-icons/fi';
import { HiOutlineCalendar } from 'react-icons/hi';
import Heatmap from './Heatmap';
import live from '../data/live.json';
import {
  achievements,
  education,
  experience,
  profile,
  projects,
  skills,
} from '../data/resume';

type Live = {
  github?: {
    totalContributions: number;
    followers: number;
    publicRepos: number;
    days: [string, number][];
    languages: { name: string; count: number }[];
    repos: {
      name: string;
      description: string;
      url: string;
      homepage: string;
      language: string;
      stars: number;
      forks: number;
      pushedAt: string;
      archived: boolean;
    }[];
    fetchedAt: string;
  };
  leetcode?: {
    ranking: number;
    streak: number;
    activeDays: number;
    solved: { all: number; easy: number; medium: number; hard: number };
    total: { all: number; easy: number; medium: number; hard: number };
    days: [string, number][];
    languages: { name: string; count: number }[];
    recent: { title: string; url: string; date: string }[];
    fetchedAt: string;
  };
};

const data = live as unknown as Live;

// Short descriptions for repos that have none on GitHub.
const REPO_NOTES: Record<string, string> = {
  ThePennFlowers:
    'Portfolio site for The Penn Flowers, built with modular TypeScript and React components and hosted on GitHub Pages.',
  'sap-scale-8':
    'SAP × SkyLink Airlines predictive maintenance dashboard for an airline fleet, built with React and SAP UI5 Web Components.',
  'CS202-G2-AY2526T2': 'SMU CS202 team project (G2T1).',
};

const nf = new Intl.NumberFormat('en-US');
const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString('en-SG', {
    month: 'short',
    year: 'numeric',
  });
const shortDate = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

/** Bold the numbers that carry the impact: 70%, 100+, $5,000. */
function Metric({ text }: { text: string }) {
  const parts = text.split(/(\$[\d,]+|\d+(?:\.\d+)?%|\d+\+)/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong
            key={i}
            className="font-medium text-zinc-900 dark:text-zinc-100"
          >
            {p}
          </strong>
        ) : (
          p
        ),
      )}
    </>
  );
}

function useTheme() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, () => setDark((d) => !d)] as const;
}

function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="py-16 sm:py-20">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

const card =
  'rounded-2xl border border-zinc-900/[0.08] bg-white dark:border-white/[0.08] dark:bg-zinc-900';

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
      {children}
    </span>
  );
}

function ExternalLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 transition-colors hover:text-emerald-700 dark:hover:text-emerald-400 ${className}`}
    >
      {children}
    </a>
  );
}

function Nav() {
  const [dark, toggle] = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/70 bg-zinc-50/80 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-950/80">
      <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5">
        <a href="#top" className="font-medium text-zinc-900 dark:text-zinc-50">
          Isaac Pua
        </a>
        <div className="flex items-center gap-1 text-sm text-zinc-600 dark:text-zinc-400">
          {[
            ['Experience', '#experience'],
            ['Projects', '#projects'],
            ['Activity', '#activity'],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="hidden rounded-lg px-3 py-1.5 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 sm:block dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {label}
            </a>
          ))}
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <FiFileText /> Resume
          </a>
          <button
            onClick={toggle}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="ml-1 rounded-lg p-2 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {dark ? <FiSun /> : <FiMoon />}
          </button>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  const gh = data.github;
  const lc = data.leetcode;
  const stats = [
    { value: '5', label: 'internships' },
    { value: '3', label: 'hackathon podiums' },
    gh && {
      value: nf.format(gh.totalContributions),
      label: 'GitHub contributions this year',
    },
    lc && { value: String(lc.solved.all), label: 'LeetCode problems solved' },
  ].filter(Boolean) as { value: string; label: string }[];

  const socials = [
    { href: profile.links.github, icon: <FaGithub />, label: 'GitHub' },
    { href: profile.links.linkedin, icon: <FaLinkedin />, label: 'LinkedIn' },
    { href: profile.links.leetcode, icon: <SiLeetcode />, label: 'LeetCode' },
    { href: profile.links.luma, icon: <HiOutlineCalendar />, label: 'Luma' },
  ];

  return (
    <section id="top" className="pt-16 pb-12 sm:pt-24">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <img
          src={profile.photo}
          alt="Isaac Pua"
          width={112}
          height={112}
          className="h-24 w-24 shrink-0 rounded-full object-cover ring-1 ring-zinc-900/10 sm:h-28 sm:w-28 dark:ring-white/10"
        />
        <div>
          <h1 className="text-4xl font-medium tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            {profile.name}
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            {profile.fullName} · <FiMapPin className="inline -mt-0.5" />{' '}
            {profile.location}
          </p>
        </div>
      </div>

      <p className="mt-8 max-w-3xl text-xl leading-relaxed text-zinc-900 sm:text-2xl dark:text-zinc-100">
        {profile.headline}
      </p>
      <p className="mt-4 max-w-3xl leading-relaxed text-zinc-600 dark:text-zinc-400">
        {profile.summary}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a
          href={profile.resumeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-medium text-white transition-colors hover:bg-emerald-600 active:scale-[0.98]"
        >
          <FiFileText /> View resume
        </a>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          {socials.map((s) => (
            <ExternalLink key={s.label} href={s.href}>
              <span className="text-zinc-400 dark:text-zinc-500">{s.icon}</span>
              {s.label}
            </ExternalLink>
          ))}
        </div>
      </div>

      <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-900/[0.08] bg-zinc-900/[0.08] sm:grid-cols-4 dark:border-white/[0.08] dark:bg-white/[0.08]">
        {stats.map((s) => (
          <div key={s.label} className="bg-white px-5 py-4 dark:bg-zinc-900">
            <dd className="text-3xl font-medium tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
              {s.value}
            </dd>
            <dt className="mt-1 text-sm text-zinc-500">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="relative space-y-10 border-l border-zinc-200 pl-6 sm:pl-8 dark:border-zinc-800">
        {experience.map((e) => (
          <li key={e.company + e.dates} className="relative">
            <span
              className={`absolute top-1.5 -left-[31px] h-3 w-3 rounded-full ring-4 ring-zinc-50 sm:-left-[39px] dark:ring-zinc-950 ${
                e.upcoming ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-600'
              }`}
            />
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                {e.role} <span className="font-normal text-zinc-400">·</span>{' '}
                <span className="text-zinc-600 dark:text-zinc-300">
                  {e.company}
                </span>
                {e.upcoming && (
                  <span className="ml-2 align-baseline text-xs font-normal text-emerald-700 dark:text-emerald-400">
                    Upcoming
                  </span>
                )}
              </h3>
              <p className="shrink-0 font-mono text-xs text-zinc-500 tabular-nums">
                {e.dates}
              </p>
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {e.blurb ? `${e.blurb} · ` : ''}
              {e.location}
            </p>
            {e.bullets.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {e.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                    <span>
                      <Metric text={b} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Projects() {
  return (
    <Section id="projects" title="Projects">
      <div className="grid gap-5 md:grid-cols-2">
        {projects.map((p) => (
          <article
            key={p.title}
            className={`${card} group flex flex-col overflow-hidden`}
          >
            <div className="flex flex-1 flex-col p-6">
              <p className="font-mono text-xs text-zinc-500">{p.context}</p>
              <h3 className="mt-2 text-lg font-medium tracking-tight text-zinc-900 dark:text-zinc-50">
                {p.title}
              </h3>
              <ul className="mt-3 flex-1 space-y-2 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {p.bullets.map((b) => (
                  <li key={b}>
                    <Metric text={b} />
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-4 border-t border-zinc-100 pt-4 text-sm font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                {p.links.map((l) => (
                  <ExternalLink key={l.url} href={l.url}>
                    {l.label === 'Code' && <FaGithub />} {l.label}{' '}
                    <FiArrowUpRight />
                  </ExternalLink>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Achievements() {
  return (
    <Section id="awards" title="Awards">
      <ul
        className={`${card} divide-y divide-zinc-900/[0.08] dark:divide-white/[0.08]`}
      >
        {achievements.map((a) => (
          <li key={a.title}>
            <a
              href={a.url}
              target="_blank"
              rel="noreferrer"
              className="group grid gap-1 px-6 py-5 transition-colors hover:bg-zinc-50 sm:grid-cols-[64px_1fr_auto] sm:items-baseline sm:gap-6 dark:hover:bg-white/[0.03]"
            >
              <span className="font-mono text-sm text-zinc-500 tabular-nums">
                {a.place}
              </span>
              <span>
                <span className="block font-medium text-zinc-900 dark:text-zinc-50">
                  {a.title}
                </span>
                <span className="mt-1 block text-sm text-zinc-600 dark:text-zinc-400">
                  <Metric text={a.detail} />
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                LinkedIn <FiArrowUpRight />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function About() {
  return (
    <Section id="about" title="Education and skills">
      <div className="grid gap-5 lg:grid-cols-5">
        <div className={`${card} p-6 lg:col-span-2`}>
          <p className="font-mono text-xs text-zinc-500">{education.dates}</p>
          <h3 className="mt-2 font-medium text-zinc-900 dark:text-zinc-50">
            {education.school}
          </h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {education.degree}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Coursework:{' '}
            </span>
            {education.coursework}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Leadership:{' '}
            </span>
            {education.leadershipRole},{' '}
            <a
              href={education.leadershipUrl}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-zinc-300 underline-offset-2 transition-colors hover:text-emerald-700 dark:decoration-zinc-600 dark:hover:text-emerald-400"
            >
              {education.leadershipOrg}
            </a>
            : {education.leadership}
          </p>
        </div>
        <div className={`${card} space-y-5 p-6 lg:col-span-3`}>
          {skills.map((s) => (
            <div key={s.group}>
              <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {s.group}
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.items.map((i) => (
                  <Tag key={i}>{i}</Tag>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function StatBox({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-medium tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
        {value}
      </p>
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  );
}

function GitHub() {
  const gh = data.github;
  if (!gh) return null;
  const end = gh.days[gh.days.length - 1]?.[0] ?? gh.fetchedAt.slice(0, 10);
  const langTotal = gh.languages.reduce((n, l) => n + l.count, 0);
  const activeDays = gh.days.filter(([, c]) => c > 0).length;

  return (
    <div className={card}>
      <div className="p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-50">
            <FaGithub className="text-zinc-400 dark:text-zinc-500" /> GitHub
          </h3>
          <ExternalLink
            href={profile.links.github}
            className="text-sm text-zinc-500"
          >
            @isaacpua <FiArrowUpRight />
          </ExternalLink>
        </div>
        <div className="mb-6 grid grid-cols-3 gap-4">
          <StatBox
            value={nf.format(gh.totalContributions)}
            label="contributions in the last year"
          />
          <StatBox value={String(activeDays)} label="active days" />
          <StatBox value={String(gh.publicRepos)} label="public repositories" />
        </div>
        <Heatmap
          days={gh.days}
          end={end}
          palette="gh"
          unit="contribution"
          label={`${gh.totalContributions} GitHub contributions in the last year`}
        />
        {langTotal > 0 && (
          <p className="mt-4 text-sm text-zinc-500">
            {gh.languages.map((l) => `${l.name} ${l.count}`).join(' · ')}{' '}
            <span className="text-zinc-400">repos by language</span>
          </p>
        )}
      </div>

      <ul className="divide-y divide-zinc-900/[0.08] border-t border-zinc-900/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08]">
        {gh.repos.map((r) => (
          <li key={r.name}>
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="group grid gap-1 px-6 py-4 transition-colors hover:bg-zinc-50 sm:grid-cols-[220px_1fr_auto] sm:items-baseline sm:gap-6 dark:hover:bg-white/[0.03]"
            >
              <span className="font-mono text-sm break-all text-zinc-900 transition-colors group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
                {r.name}
              </span>
              <span className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">
                {r.description || REPO_NOTES[r.name] || ''}
              </span>
              <span className="flex items-center gap-4 font-mono text-xs text-zinc-500 tabular-nums sm:justify-end">
                {r.language && <span>{r.language}</span>}
                {r.stars > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <FaStar /> {r.stars}
                  </span>
                )}
                {r.forks > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <FaCodeBranch /> {r.forks}
                  </span>
                )}
                <span>{monthYear(r.pushedAt)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Neutral steps for the difficulty mix: easy light, hard dark.
const DIFF = [
  {
    key: 'easy',
    label: 'Easy',
    cls: 'stroke-zinc-300 dark:stroke-zinc-600',
    bar: 'bg-zinc-300 dark:bg-zinc-600',
  },
  {
    key: 'medium',
    label: 'Medium',
    cls: 'stroke-zinc-500 dark:stroke-zinc-400',
    bar: 'bg-zinc-500 dark:bg-zinc-400',
  },
  {
    key: 'hard',
    label: 'Hard',
    cls: 'stroke-zinc-800 dark:stroke-zinc-200',
    bar: 'bg-zinc-800 dark:bg-zinc-200',
  },
] as const;

function Ring({
  solved,
  total,
}: {
  solved: { all: number; easy: number; medium: number; hard: number };
  total: number;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  // Arcs show the mix of difficulties among solved problems.
  let offset = 0;
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          strokeWidth="8"
          className="stroke-zinc-100 dark:stroke-zinc-800"
        />
        {DIFF.map((d) => {
          const n = solved[d.key];
          const len = solved.all ? (n / solved.all) * c : 0;
          const el = (
            <circle
              key={d.key}
              cx="64"
              cy="64"
              r={r}
              fill="none"
              strokeWidth="8"
              className={d.cls}
              strokeDasharray={`${Math.max(len - 3, 0)} ${c}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-medium tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
          {solved.all}
        </span>
        <span className="text-xs text-zinc-500">of {nf.format(total)}</span>
      </div>
    </div>
  );
}

function LeetCode() {
  const lc = data.leetcode;
  if (!lc) return null;
  const end = lc.fetchedAt.slice(0, 10);
  const yearSubs = lc.days
    .filter(
      ([d]) =>
        d > new Date(Date.parse(end) - 365 * 864e5).toISOString().slice(0, 10),
    )
    .reduce((n, [, c]) => n + c, 0);

  return (
    <div className={`${card} p-6`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h3 className="flex items-center gap-2 font-medium text-zinc-900 dark:text-zinc-50">
          <SiLeetcode className="text-zinc-400 dark:text-zinc-500" /> LeetCode
        </h3>
        <ExternalLink
          href={profile.links.leetcode}
          className="text-sm text-zinc-500"
        >
          @isaacpua <FiArrowUpRight />
        </ExternalLink>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Ring solved={lc.solved} total={lc.total.all} />
            <div className="flex-1 space-y-3">
              {DIFF.map((d) => {
                const n = lc.solved[d.key];
                const of = lc.total[d.key];
                return (
                  <div key={d.key}>
                    <div className="flex justify-between text-sm">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {d.label}
                      </span>
                      <span className="text-zinc-500 tabular-nums">
                        <span className="text-zinc-900 dark:text-zinc-100">
                          {n}
                        </span>{' '}
                        / {nf.format(of)}
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-sm bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className={`h-full ${d.bar}`}
                        style={{ width: `${Math.max((n / of) * 100, 1.5)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-zinc-900/[0.08] pt-6 dark:border-white/[0.08]">
            <StatBox value={`${lc.streak} days`} label="best streak" />
            <StatBox value={String(lc.activeDays)} label="active days" />
            <StatBox
              value={nf.format(yearSubs)}
              label="submissions this year"
            />
          </div>
        </div>

        <div className="flex flex-col">
          <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Recently solved
          </h4>
          <ul className="mt-2 flex-1 divide-y divide-zinc-900/[0.06] dark:divide-white/[0.06]">
            {lc.recent.slice(0, 6).map((s) => (
              <li key={s.url + s.date}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-baseline justify-between gap-4 py-2 text-sm"
                >
                  <span className="text-zinc-700 transition-colors group-hover:text-emerald-700 dark:text-zinc-300 dark:group-hover:text-emerald-400">
                    {s.title}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-zinc-500">
                    {shortDate(s.date)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {lc.languages.length > 0 && (
            <p className="mt-4 text-sm text-zinc-500">
              Mostly in{' '}
              {lc.languages
                .slice(0, 2)
                .map((l) => `${l.name} (${l.count})`)
                .join(' and ')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Activity() {
  const updated = data.github?.fetchedAt ?? data.leetcode?.fetchedAt;
  return (
    <Section
      id="activity"
      title="Activity"
      aside={
        updated && (
          <p className="font-mono text-xs text-zinc-500">
            Updated {shortDate(updated.slice(0, 10))}
          </p>
        )
      }
    >
      <div className="space-y-5">
        <GitHub />
        <LeetCode />
      </div>
    </Section>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
      <Nav />
      <main className="mx-auto max-w-5xl px-5">
        <Hero />
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
          <Experience />
          <Projects />
          <Achievements />
          <About />
          <Activity />
        </div>
      </main>
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Isaac Pua</p>
          <div className="flex gap-5">
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Resume
            </a>
            <ExternalLink href={profile.links.github}>GitHub</ExternalLink>
            <ExternalLink href={profile.links.linkedin}>LinkedIn</ExternalLink>
            <ExternalLink href={profile.links.leetcode}>LeetCode</ExternalLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
