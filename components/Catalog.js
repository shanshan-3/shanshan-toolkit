'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { slugifyTopic } from '../lib/topics';
import { SEARCH_INPUT_ATTR } from '../lib/search-input';

const OWN_PREFIX = 'shanshan-3/';
const LOCAL = 'Local skills';
const SINGLES = 'Single-skill sources';
const PREVIEW_COUNT = 6;
const EXAMPLES = ['code review', 'animation', 'mobile app', 'security'];

function FilterSelect({ ariaLabel, value, onChange, wrapperClassName = '', children }) {
  return (
    <div className={`relative min-w-0 ${wrapperClassName}`}>
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 appearance-none truncate rounded-full border border-hairline bg-canvas py-2 pl-4 pr-9 text-[14px] text-ink transition-colors hover:border-ink sm:w-auto sm:max-w-[210px]"
      >
        {children}
      </select>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
      >
        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function matches(skill, q) {
  const haystack = [skill.name, skill.slug, skill.description, skill.sourceRepo || '', ...(skill.topics || [])]
    .join(' ')
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function plural(count, word) {
  return `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;
}

function rank(key) {
  if (key.startsWith(OWN_PREFIX)) return 0;
  if (key === LOCAL) return 2;
  if (key === SINGLES) return 3;
  return 1;
}

function groupSkills(visible, sizes) {
  const groups = new Map();
  for (const skill of visible) {
    const source = skill.sourceRepo;
    const key = !source ? LOCAL : sizes.get(source) === 1 && !source.startsWith(OWN_PREFIX) ? SINGLES : source;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(skill);
  }
  // Skills arrive sorted by stars, so a stable sort keeps that order within a rank.
  return [...groups].sort(([a], [b]) => rank(a) - rank(b));
}

function SkillGroup({ name, skills, showAll }) {
  const [open, setOpen] = useState(false);
  const listRef = useRef(null);

  // The "Show all" button is gone once open, so hand focus to the first skill it revealed.
  useEffect(() => {
    if (open) listRef.current?.children[PREVIEW_COUNT]?.querySelector('a')?.focus({ preventScroll: true });
  }, [open]);

  const all = open || showAll || skills.length <= PREVIEW_COUNT;
  const shown = all ? skills : skills.slice(0, PREVIEW_COUNT);
  const isRepo = name !== LOCAL && name !== SINGLES;
  const count = plural(skills.length, 'skill');

  return (
    <section className="grid gap-4 border-t border-hairline py-6 xl:grid-cols-[220px_minmax(0,1fr)] xl:gap-6">
      <div>
        <h3 className="break-words font-medium leading-snug text-ink">
          {isRepo ? (
            <Link href={`/${name}`} prefetch={false} className="decoration-strong underline-offset-4 hover:underline">
              {name}
            </Link>
          ) : name}
        </h3>
        <p className="mt-0.5 text-[14px] text-muted">
          {name.startsWith(OWN_PREFIX) ? (
            <><span className="text-accent-ink">Made by me</span>, {count}</>
          ) : isRepo && skills[0].stars != null ? (
            `${plural(skills[0].stars, 'star')}, ${count}`
          ) : count}
        </p>
      </div>
      <div>
        <ul ref={listRef} className="-mx-3 -my-2.5 grid gap-x-3 md:grid-cols-2">
          {shown.map((skill, i) => (
            <li
              key={skill.slug}
              // Only skills revealed by "Show all" animate; search results must feel instant.
              style={open && i >= PREVIEW_COUNT ? { '--enter-delay': `${Math.min(i - PREVIEW_COUNT, 6) * 30}ms` } : undefined}
              className={`${open && !showAll && i >= PREVIEW_COUNT ? 'animate-enter' : ''} relative min-w-0 rounded-lg px-3 py-2.5 transition-colors hover:bg-elevated`}
            >
              <Link
                href={`/skills/${skill.slug}`}
                prefetch={false}
                className="break-words font-medium text-ink after:absolute after:inset-0 after:rounded-lg"
              >
                {skill.name}
              </Link>
              {name === SINGLES && (
                <p className="truncate text-[13px] text-muted">{skill.sourceRepo}, {plural(skill.stars ?? 0, 'star')}</p>
              )}
              <p className="line-clamp-2 text-[14px] leading-[1.5] text-secondary">{skill.description}</p>
            </li>
          ))}
        </ul>
        {!all && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Show all ${skills.length} skills from ${name}`}
            className="mt-4 py-1.5 text-[14px] text-secondary underline decoration-strong underline-offset-4 transition-colors hover:text-ink"
          >
            Show all {skills.length}
          </button>
        )}
      </div>
    </section>
  );
}

// `intro` sits beside the search; `children` (featured, packs) step aside while searching.
export default function Catalog({ skills, topics = [], repos = [], packs = [], intro, art, children }) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [repo, setRepo] = useState('');
  const [pack, setPack] = useState('');

  const packSkillSlugs = useMemo(
    () => (pack ? new Set((packs.find((p) => p.slug === pack) || {}).skillSlugs || []) : null),
    [packs, pack],
  );

  const sizes = useMemo(() => {
    const map = new Map();
    for (const s of skills) if (s.sourceRepo) map.set(s.sourceRepo, (map.get(s.sourceRepo) || 0) + 1);
    return map;
  }, [skills]);

  const q = query.trim().toLowerCase();
  const visible = useMemo(() => skills.filter((s) => {
    if (q && !matches(s, q)) return false;
    if (topic && !(s.topics || []).some((t) => slugifyTopic(t) === topic)) return false;
    if (repo && s.sourceRepo !== repo) return false;
    if (packSkillSlugs && !packSkillSlugs.has(s.slug)) return false;
    return true;
  }), [skills, q, topic, repo, packSkillSlugs]);

  const groups = useMemo(() => groupSkills(visible, sizes), [visible, sizes]);
  const filtered = Boolean(topic || repo || pack);

  function clear() {
    setTopic('');
    setRepo('');
    setPack('');
  }

  return (
    <>
      <section className="relative pb-12 pt-6 sm:pt-10 lg:pb-14">
        {art}
        <div className="max-w-[720px] xl:max-w-[570px]">
          {intro}
          <div className="relative mt-7">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-ink"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.8-3.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              {...{ [SEARCH_INPUT_ATTR]: true }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${skills.length} skills`}
              aria-label="Search skills"
              className="h-[58px] w-full rounded-full border border-strong bg-canvas pl-[52px] pr-16 text-[16px] text-ink shadow-[0_2px_8px_rgba(0,0,0,0.05)] outline-none transition-[border-color,box-shadow] placeholder:text-muted focus:border-ink focus:shadow-[0_0_0_3px_rgba(17,17,16,0.1)]"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid h-[38px] w-[38px] -translate-y-1/2 place-items-center rounded-full bg-elevated text-secondary transition-colors hover:text-ink"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden h-[38px] w-[38px] -translate-y-1/2 place-items-center rounded-full bg-elevated font-mono text-[14px] text-secondary sm:grid">
                /
              </kbd>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px]">
            <span className="text-muted">Try</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setQuery(example)}
                className="py-1.5 text-secondary underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!q && children}

      <section aria-labelledby="skills-heading">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 id="skills-heading" className="section-title">{q ? 'Results' : 'All skills'}</h2>
            <p role="status" className="mt-1 text-secondary">
              {plural(visible.length, 'skill')} from {plural(new Set(visible.map((s) => s.sourceRepo)).size, 'source')}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {filtered && (
              <button
                type="button"
                onClick={clear}
                className="order-last self-start py-1 text-[14px] text-secondary underline decoration-strong underline-offset-4 transition-colors hover:text-ink sm:self-auto xl:order-none"
              >
                Clear filters
              </button>
            )}
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
              <FilterSelect ariaLabel="Filter by topic" value={topic} onChange={setTopic}>
                <option value="">All topics</option>
                {topics.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.title}</option>
                ))}
              </FilterSelect>
              <FilterSelect ariaLabel="Filter by pack" value={pack} onChange={setPack}>
                <option value="">All packs</option>
                {packs.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.title}</option>
                ))}
              </FilterSelect>
              <FilterSelect
                ariaLabel="Filter by source repo"
                value={repo}
                onChange={setRepo}
                wrapperClassName="col-span-2 sm:col-span-1"
              >
                <option value="">All sources</option>
                {repos.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </FilterSelect>
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="border-t border-hairline py-10 text-secondary">
            {q ? <>No skills match “{query.trim()}”. Try a shorter search.</> : 'No skills match these filters.'}
          </p>
        ) : (
          groups.map(([name, items]) => (
            <SkillGroup key={name} name={name} skills={items} showAll={Boolean(q) || filtered} />
          ))
        )}
      </section>
    </>
  );
}
