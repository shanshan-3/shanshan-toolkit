import { getResources } from '../../lib/catalog';
import ResourceCatalog from '../../components/ResourceCatalog';

export const metadata = { title: 'Resources — shanshan / toolkit' };

export default function ResourcesPage() {
  const resources = getResources();
  return (
    <div className="pt-6 sm:pt-10">
      <div className="mb-8">
        <h1 className="page-title">
          Resources
        </h1>
        <p className="mt-3 max-w-[56ch] text-secondary">
          Tools, docs, and design references I keep coming back to.
        </p>
      </div>
      <ResourceCatalog resources={resources} />
    </div>
  );
}
