import Link from 'next/link';

// Served for every URL that is not a published CMS page. The live host returns
// this with a real 404 status (see ErrorDocument 404 in public/.htaccess).
export const dynamic = 'force-static';

export const metadata = {
  title: 'Page not found | Taxaccolega',
  description: 'The page you are looking for does not exist or has moved.',
  robots: { index: false, follow: true },
};

const popularLinks = [
  { href: '/accounts/bookkeeping-services/', label: 'Bookkeeping services' },
  { href: '/accounts/annual-accounts/', label: 'Annual accounts' },
  { href: '/taxation/', label: 'Taxation services' },
  { href: '/company-formation/', label: 'Company formation' },
  { href: '/blog/', label: 'Tax & accounting blog' },
  { href: '/about-us/', label: 'About us' },
];

export default function NotFound() {
  return (
    <section className="bg-[#f8f6f4] py-20">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#1D3C45]/70">Error 404</p>
        <h1 className="mt-3 text-4xl font-bold text-[#1D3C45] md:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-secondary">
          Sorry, the page you were looking for does not exist, has been moved or is no longer available.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-warning">Back to homepage</Link>
          <Link href="/contact-us/" className="btn btn-outline-secondary">Contact us</Link>
        </div>

        <div className="mx-auto mt-14 max-w-3xl">
          <h2 className="text-xl font-semibold text-[#1D3C45]">You may be looking for</h2>
          <ul className="mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
            {popularLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-md border border-[#1D3C45]/15 bg-white px-5 py-4 text-left font-medium text-[#1D3C45] no-underline transition hover:border-[#1D3C45]/40 hover:shadow-sm"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
