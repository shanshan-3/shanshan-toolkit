import Link from 'next/link';
import Catalog from '../components/Catalog';
import CopyButton from '../components/CopyButton';
import PackCard from '../components/PackCard';
import { PixelIcon, Toolbox } from '../components/PixelArt';
import { getPacks, loadCatalog, loadSkills } from '../lib/catalog';
import { SITE_URL } from '../lib/site';

const FEATURED_PACK = 'shipkit';
const STEPS = [
  { icon: 'plan', label: 'Plan', command: '/kit:spec' },
  { icon: 'design', label: 'Design', command: '/kit:design' },
  { icon: 'build', label: 'Build', command: '/kit:build' },
  { icon: 'ship', label: 'Ship', command: '/kit:ship' },
];

function ShipKitFeature({ pack }) {
  return (
    <section aria-labelledby="shipkit-heading" className="grid overflow-hidden rounded-[20px] bg-elevated xl:grid-cols-[5fr_7fr]">
      <div className="flex flex-col items-start p-6 sm:p-8">
        <h2 id="shipkit-heading" className="text-[34px] font-medium leading-tight tracking-[-0.035em] text-ink sm:text-[38px]">
          ShipKit
        </h2>
        <p className="mb-7 mt-2 max-w-[44ch] text-secondary">
          My workflow for building with AI. It plans, designs, builds and checks, and stops for your OK before moving on.
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3">
          <CopyButton
            text={`npx skills add ${SITE_URL}/p/${pack.slug}`}
            label="Copy install command"
            ariaLabel="Copy install command for ShipKit"
            variant="primary"
          />
          <Link
            href={`/p/${pack.slug}`}
            prefetch={false}
            className="text-[14px] text-ink underline decoration-strong underline-offset-4 transition-colors hover:decoration-accent"
          >
            See all {pack.skills.length} skills
          </Link>
        </div>
      </div>
      <ol className="grid grid-cols-2 gap-px bg-hairline pt-px sm:grid-cols-4 xl:pl-px xl:pt-0">
        {STEPS.map((step) => (
          <li key={step.label} className="step flex flex-col bg-elevated p-5 xl:pt-8">
            <PixelIcon name={step.icon} className={`step-icon step-icon-${step.icon} mb-8 w-[72px] text-ink xl:mb-12 xl:w-[84px]`} />
            <span className="mt-auto text-[18px] font-medium text-ink">{step.label}</span>
            <code className="font-mono text-[12.5px] text-muted">{step.command}</code>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function HomePage() {
  const all = loadSkills();
  const skills = all.map(({ slug, name, description, sourceRepo, stars, topics }) => ({
    slug, name, description, sourceRepo, stars, topics,
  }));
  const repos = [...new Set(all.map((s) => s.sourceRepo).filter(Boolean))].sort();
  const topics = loadCatalog().topics || [];
  const packs = getPacks();
  const featured = packs.find((p) => p.slug === FEATURED_PACK);
  const installAll = `npx skills add ${SITE_URL}`;

  return (
    <Catalog
      skills={skills}
      topics={topics}
      repos={repos}
      packs={packs.map((p) => ({ slug: p.slug, title: p.title, skillSlugs: p.skills.map((s) => s.slug) }))}
      art={<Toolbox className="absolute bottom-14 right-4 hidden w-[290px] text-ink xl:block 2xl:right-16" />}
      intro={(
        <>
          <h1 className="text-balance text-[40px] font-medium leading-[1.04] tracking-[-0.045em] text-ink sm:text-[56px] xl:text-[62px]">
            Find a skill for the&nbsp;job
          </h1>
          <p className="mt-4 max-w-[480px] text-pretty text-[17px] leading-[1.55] text-secondary">
            The agent skills I keep across projects. Read the source, then install one skill or the whole set.
          </p>
        </>
      )}
    >
      {/* The side panel holds this command on large screens. */}
      <div className="-mt-6 mb-8 flex items-center gap-3 lg:hidden">
        <code className="min-w-0 truncate font-mono text-[13px] text-secondary">{installAll}</code>
        <CopyButton text={installAll} ariaLabel="Copy command for all skills" iconOnly />
      </div>
      <div className="mb-16 space-y-16">
        {featured && <ShipKitFeature pack={featured} />}
        <section aria-labelledby="packs-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="packs-heading" className="section-title">Packs</h2>
              <p className="mt-1 text-secondary">Install a whole set with one command.</p>
            </div>
            <Link
              href="/packs"
              prefetch={false}
              className="shrink-0 text-[14px] text-secondary underline decoration-strong underline-offset-4 transition-colors hover:text-ink"
            >
              View all
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-5">
            {packs.filter((p) => p !== featured).map((pack) => <PackCard key={pack.slug} pack={pack} />)}
          </ul>
        </section>
      </div>
    </Catalog>
  );
}
