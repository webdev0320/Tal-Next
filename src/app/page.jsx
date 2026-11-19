import CmsRoute, { generateCmsMetadata } from '../components/CmsRoute';

// Homepage. Kept separate from the [[...slug]] catch-all so the static export
// does not depend on an optional catch-all providing the root param.
export async function generateMetadata() {
  return generateCmsMetadata('/');
}

export default function Page() {
  return <CmsRoute path="/" />;
}
