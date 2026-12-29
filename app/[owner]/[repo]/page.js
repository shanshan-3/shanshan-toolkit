import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getRepo, repoGroups } from '../../../lib/catalog';
import SkillList from '../../../components/SkillList';
import InstallBar from '../../../components/InstallBar';

export const dynamicParams = false;

export function generateStaticParams() {
  return repoGroups().map((g) => {
    const [owner, repo] = g.repo.split('/');
    return { owner, repo };
  });
}

export async function generateMetadata({ params }) {
  const { owner, repo } = await params;
  return { title: `${owner}/${repo} — shanshan-3 agent-skills` };
}

export default async function RepoPage({ params }) {
  const { owner, repo } = await params;
  const group = getRepo(`${owner}/${repo}`);
  if (!group) notFound();

  const command = `npx skills add ${group.repo}`;
  const githubUrl = `https://github.com/${group.repo}`;

  return (
    <div className="pt-6 sm:pt-10">
      <Link href="/" prefetch={false} className="back-link">← All skills</Link>
      <h1 className="page-title mt-5 break-words">{group.repo}</h1>
      <p className="mb-6 mt-3 text-secondary">
        {group.stars > 0 && `${group.stars.toLocaleString('en-US')} ${group.stars === 1 ? 'star' : 'stars'} on `}
        <a href={githubUrl} target="_blank" rel="noreferrer" className="underline decoration-strong underline-offset-4 transition-colors hover:text-ink">
          github.com/{group.repo}
        </a>
      </p>
      <InstallBar command={command} />
      <p className="mb-3 mt-10 text-[14px] text-muted">
        {group.skills.length} {group.skills.length === 1 ? 'skill' : 'skills'} from this repo
      </p>
      <SkillList skills={group.skills} showSource={false} />
    </div>
  );
}
