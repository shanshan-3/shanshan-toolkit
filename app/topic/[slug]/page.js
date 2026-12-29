import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getResourcesByTopic, getTopic, topicGroups } from '../../../lib/catalog';
import SkillList from '../../../components/SkillList';

export const dynamicParams = false;

export function generateStaticParams() {
  return topicGroups().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  return { title: topic ? `${topic.title} — shanshan-3 agent-skills` : 'Topic not found' };
}

export default async function TopicPage({ params }) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  return (
    <div className="pt-6 sm:pt-10">
      <Link href="/topic" prefetch={false} className="back-link">← All topics</Link>
      <h1 className="page-title mt-5">{topic.title}</h1>
      <p className="mb-8 mt-3 text-secondary">
        {topic.skills.length} {topic.skills.length === 1 ? 'skill' : 'skills'}
      </p>
      <SkillList skills={topic.skills} />

      <TopicResources title={topic.title} />
    </div>
  );
}

function TopicResources({ title }) {
  const resources = getResourcesByTopic(title);
  if (!resources.length) return null;
  return (
    <section className="mt-14">
      <h2 className="section-title mb-5">Resources</h2>
      <ul className="divide-y divide-hairline border-y border-hairline">
        {resources.map((r) => (
          <li key={r.id} className="py-4">
            <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-ink decoration-strong underline-offset-4 hover:underline">
              {r.title}
            </a>
            <span className="ml-3 text-[13px] text-muted">{r.domain}</span>
            {r.note && <p className="mt-0.5 text-[14px] text-secondary">{r.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
