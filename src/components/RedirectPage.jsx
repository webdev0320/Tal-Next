/**
 * Pre-rendered stand-in for a redirected URL. The live server answers with a
 * real 301/302 from .htaccess (scripts/publish-redirects.mjs) before this page
 * is ever reached; this page covers dev and any host without .htaccess support.
 */
export default function RedirectPage({ target }) {
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <section className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg">
          This page has moved. <a href={target}>Continue to the new page</a>.
        </p>
      </section>
    </>
  );
}
