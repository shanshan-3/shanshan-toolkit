import PackCard from '../../components/PackCard';
import { getPacks } from '../../lib/catalog';

export const metadata = { title: 'Packs — shanshan / toolkit' };

export default function PacksPage() {
  const packs = getPacks();

  return (
    <div className="pt-6 sm:pt-10">
      <h1 className="page-title">Packs</h1>
      <p className="mb-9 mt-3 max-w-[56ch] text-secondary">
        Ready-made skill sets by workflow. Copy one command to install the whole group.
      </p>
      {packs.length === 0 ? (
        <p className="text-muted">No packs defined yet.</p>
      ) : (
        <ul className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
          {packs.map((pack) => <PackCard key={pack.slug} pack={pack} showDescription />)}
        </ul>
      )}
    </div>
  );
}
