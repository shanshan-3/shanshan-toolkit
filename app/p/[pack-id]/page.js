import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPack, getPacks } from '../../../lib/catalog';
import { SITE_URL } from '../../../lib/site';
import SkillList from '../../../components/SkillList';
import InstallBar from '../../../components/InstallBar';
import { PackCover } from '../../../components/PixelArt';

export const dynamicParams = false;

export function generateStaticParams() {
  return getPacks().map((p) => ({ 'pack-id': p.slug }));
}

export async function generateMetadata({ params }) {
  const { 'pack-id': packId } = await params;
  const pack = getPack(packId);
  return { title: pack ? `${pack.title} — shanshan-3 agent-skills` : 'Pack not found' };
}

export default async function PackPage({ params }) {
  const { 'pack-id': packId } = await params;
  const pack = getPack(packId);
  if (!pack) notFound();

  const command = `npx skills add ${SITE_URL}/p/${pack.slug}`;

  return (
    <div className="pt-6 sm:pt-10">
      <Link href="/packs" prefetch={false} className="back-link">← All packs</Link>
      <div className="mb-10 mt-5 grid grid-cols-[minmax(0,1fr)] items-center gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <h1 className="page-title">{pack.title}</h1>
          <p className="mb-6 mt-3 max-w-[56ch] text-secondary">{pack.description}</p>
          <InstallBar command={command} />
        </div>
        <div className="hidden overflow-hidden rounded-xl bg-elevated text-ink xl:block">
          <PackCover slug={pack.slug} className="block aspect-[4/3] w-full" />
        </div>
      </div>
      <p className="mb-3 text-[14px] text-muted">
        {pack.skills.length} {pack.skills.length === 1 ? 'skill' : 'skills'} in this pack
      </p>
      <SkillList skills={pack.skills} />
    </div>
  );
}
