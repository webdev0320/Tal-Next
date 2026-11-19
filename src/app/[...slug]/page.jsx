import CmsRoute, { generateCmsMetadata } from '../../components/CmsRoute';
import RedirectPage from '../../components/RedirectPage';
import { getPagePaths, pathFromSlug } from '../../lib/pages';
import { findRedirect, getRedirectSourcePaths } from '../../lib/redirects';

// Static export: every published CMS page and every redirect source is generated
// at build time. Anything else is a 404 (see not-found.jsx).
// The homepage ("/") is handled by src/app/page.jsx, so it is not listed here.
export const dynamicParams = false;

export async function generateStaticParams() {
  const [pagePaths, redirectPaths] = await Promise.all([getPagePaths(), getRedirectSourcePaths()]);
  const paths = new Set([...pagePaths.filter((path) => path !== '/'), ...redirectPaths]);
  return [...paths].map((path) => ({ slug: path.split('/').filter(Boolean) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const path = pathFromSlug(slug);

  if (await findRedirect(path)) {
    return { title: 'Redirecting…', robots: { index: false, follow: false } };
  }

  return generateCmsMetadata(path);
}

export default async function Page({ params }) {
  const { slug } = await params;
  const path = pathFromSlug(slug);

  const redirect = await findRedirect(path);
  if (redirect) {
    return <RedirectPage target={redirect.target} />;
  }

  return <CmsRoute path={path} />;
}
