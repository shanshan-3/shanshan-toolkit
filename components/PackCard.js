import Link from 'next/link';
import CopyButton from './CopyButton';
import { PackCover } from './PixelArt';
import { SITE_URL } from '../lib/site';

export default function PackCard({ pack, showDescription = false }) {
  return (
    <li className="group relative min-w-0">
      <div className="overflow-hidden rounded-xl bg-elevated text-ink">
        <PackCover
          slug={pack.slug}
          className="block aspect-[4/3] w-full transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
        />
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/p/${pack.slug}`}
            prefetch={false}
            className="font-medium leading-snug tracking-[-0.01em] text-ink after:absolute after:inset-0 after:rounded-xl"
          >
            {pack.title}
          </Link>
          <p className="text-[14px] text-muted">
            {pack.skills.length} {pack.skills.length === 1 ? 'skill' : 'skills'}
          </p>
        </div>
        <div className="relative z-10 shrink-0">
          <CopyButton
            text={`npx skills add ${SITE_URL}/p/${pack.slug}`}
            ariaLabel={`Copy install command for ${pack.title}`}
            iconOnly
          />
        </div>
      </div>
      {showDescription && <p className="mt-1.5 text-[14px] leading-relaxed text-secondary">{pack.description}</p>}
    </li>
  );
}
