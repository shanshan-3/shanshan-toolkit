import Link from 'next/link';
import { topicGroups } from '../../lib/catalog';

export const metadata = { title: 'Topics — shanshan-3 agent-skills' };

export default function TopicsPage() {
  const topics = topicGroups();

  return (
    <div className="pt-6 sm:pt-10">
      <h1 className="page-title">Topics</h1>
      <p className="mb-8 mt-3 text-secondary">Browse the skills by what they help with.</p>
      {topics.length === 0 ? (
        <p className="text-muted">No topics yet.</p>
      ) : (
        <ul className="divide-y divide-hairline border-y border-hairline">
          {topics.map((topic) => (
            <li key={topic.slug} className="group relative grid gap-x-8 gap-y-1 py-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
              <div>
                <Link
                  href={`/topic/${topic.slug}`}
                  prefetch={false}
                  className="text-[18px] font-medium tracking-[-0.01em] text-ink decoration-strong underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                >
                  {topic.title}
                </Link>
                <p className="text-[14px] text-muted">
                  {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
                </p>
              </div>
              <p className="text-[14px] leading-relaxed text-secondary">
                {topic.skills.slice(0, 6).map((s) => s.name).join(', ')}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
