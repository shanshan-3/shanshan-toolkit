import Link from 'next/link';

export default function SkillList({ skills, showSource = true }) {
  return (
    <ul className="divide-y divide-hairline border-y border-hairline">
      {skills.map((skill) => (
        <li
          key={skill.slug}
          className="group relative grid gap-x-8 gap-y-1 py-4 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]"
        >
          <div className="min-w-0">
            <Link
              href={`/skills/${skill.slug}`}
              prefetch={false}
              className="break-words font-medium text-ink decoration-strong underline-offset-4 after:absolute after:inset-0 group-hover:underline"
            >
              {skill.name}
            </Link>
            {showSource && <p className="truncate text-[13px] text-muted">
              {skill.sourceRepo || 'Local skill'}
              {skill.stars > 0 && `, ${skill.stars.toLocaleString('en-US')} ${skill.stars === 1 ? 'star' : 'stars'}`}
            </p>}
          </div>
          <p className="line-clamp-2 text-[14px] leading-relaxed text-secondary">{skill.description}</p>
        </li>
      ))}
    </ul>
  );
}
