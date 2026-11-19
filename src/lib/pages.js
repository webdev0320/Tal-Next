import fs from 'node:fs';
import path from 'node:path';

import { SITE } from './seo.js';

const ADMIN_API_URL = (process.env.ADMIN_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

const REPOSITORY_ROOT = process.cwd();

const readJson = (relative) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(REPOSITORY_ROOT, relative), 'utf8'));
  } catch {
    return null;
  }
};

let fallbackCache;

/**
 * Local-only snapshot used when the admin API cannot be reached. The static
 * build itself must never fall back (see getPageByPath): a build from stale
 * data would silently drop/keep pages that were created or deleted in the CMS.
 */
function fallbackRegistry() {
  if (fallbackCache) return fallbackCache;

  const urls = readJson('public/page_urls.json') ?? [];
  const seo = readJson('public/seo-metadata.json') ?? {};

  fallbackCache = {
    pages: new Map(urls.map((value) => {
      const urlPath = normalizePath(new URL(value).pathname);
      return [urlPath, { url: urlPath }];
    })),
    seo,
  };

  return fallbackCache;
}

/** URL path used by Next.js and the CMS, always with leading/trailing slashes. */
export function normalizePath(value = '') {
  const parts = String(value).split('/').filter(Boolean);
  return parts.length ? '/' + parts.join('/') : '/';
}

export function pathFromSlug(slug) {
  if (!slug || slug.length === 0) return '/';
  return normalizePath(Array.isArray(slug) ? slug.join('/') : slug);
}

async function fetchJson(pathname) {
  // Cache-bust so the static build never reuses a proxied/CDN-cached response
  // from before a page was created, renamed or deleted in the admin.
  const separator = pathname.includes('?') ? '&' : '?';
  const url = `${ADMIN_API_URL}${pathname}${separator}_=${Date.now()}`;

  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        // Must be cacheable: 'no-store' marks the route dynamic, which the static
      // export (dynamic = "error") rejects. Safe: the ?_ = Date.now() cache-bust
      // param below makes the URL unique, so Next's data cache never reuses a
      // stale proxied/CDN-cached response.
      cache: 'force-cache',
        headers: { Accept: 'application/json' },
        // Be kind to the fallback: never let a hung backend hold a request forever.
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) {
        const error = new Error(`Admin API ${res.status} for ${url}`);
        error.status = res.status;
        throw error;
      }

      return await res.json();
    } catch (error) {
      lastError = error;
      // A real 404 (page deleted) must not be retried; connection errors should.
      if (error.status === 404 || attempt === 3) break;
      await new Promise((resolve) => setTimeout(resolve, attempt * 500));
    }
  }

  throw lastError;
}

const absoluteUrl = (urlPath) => `${SITE.url.replace(/\/+$/, '')}${urlPath === '/' ? '/' : `/${urlPath}/`}`;

function buildFallbackSeo(row, pageRow) {
  const canonical = absoluteUrl(row.url);
  const title = row.title || pageRow?.title || 'Taxaccolega';
  const description = row.description || pageRow?.title || 'Taxaccolega - Chartered Accountants.';
  const keywords = Array.isArray(row.related_keywords) ? row.related_keywords : [];

  return {
    title,
    description,
    canonical,
    keywords,
    robots: {
      index: row.robots_index !== 'noindex',
      follow: row.robots_follow !== false,
      content: row.robots_index === 'noindex' ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    },
    open_graph: {
      type: 'website',
      locale: SITE.locale.replace('-', '_'),
      site_name: SITE.name,
      title: row.og_title || title,
      description: row.og_description || description,
      url: canonical,
      image: row.og_image || SITE.defaultImage,
    },
    twitter: {
      card: 'summary_large_image',
      title: row.twitter_title || title,
      description: row.twitter_description || description,
      image: row.twitter_image || row.og_image || SITE.defaultImage,
    },
    breadcrumbs: [
      { name: 'Home', url: absoluteUrl('/') },
      { name: title, url: canonical },
    ],
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE.url.replace(/\/+$/, '')}#organization`,
          name: SITE.name,
          legalName: SITE.legalName,
          url: SITE.url,
          email: SITE.email,
          telephone: SITE.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: SITE.address.street,
            addressLocality: SITE.address.city,
            addressRegion: SITE.address.region,
            postalCode: SITE.address.postalCode,
            addressCountry: SITE.address.country,
          },
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE.url.replace(/\/+$/, '')}#website`,
          url: SITE.url,
          name: SITE.name,
          publisher: { '@id': `${SITE.url.replace(/\/+$/, '')}#organization` },
          inLanguage: 'en-GB',
        },
        {
          '@type': row.schema_page_type || 'WebPage',
          '@id': canonical,
          url: canonical,
          name: title,
          description,
          isPartOf: { '@id': `${SITE.url.replace(/\/+$/, '')}#website` },
          dateModified: new Date().toISOString(),
          breadcrumb: { '@id': `${canonical}#breadcrumb` },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: title, item: canonical },
          ],
        },
      ],
    },
  };
}

function fallbackPage(urlPath) {
  const registry = fallbackRegistry();
  const pageRow = registry.pages.get(urlPath);
  const seoRow = registry.seo[urlPath];

  // Legacy and redirect rows are deliberately not public (they 404).
  if (!pageRow || !seoRow || seoRow.robots_index === 'noindex') {
    return null;
  }

  const title = seoRow.title || 'Taxaccolega';

  return {
    data: {
      id: null,
      title,
      slug: urlPath.split('/').filter(Boolean).pop() || 'home',
      path: urlPath === '/' ? '/' : `/${urlPath}/`,
      url: absoluteUrl(urlPath),
      content: '',
      json_ld: [],
      children: [],
      updated_at: null,
      seo: buildFallbackSeo({ ...seoRow, url: urlPath, related_keywords: seoRow.keywords }, { title }),
    },
  };
}

/** Read a page by URL path. Falls back to the committed static export if the API is down. */
export async function getPageByPath(path = '') {
  const urlPath = normalizePath(path);
  const apiPath = urlPath === '/' ? '/home' : `/${urlPath.replace(/^\/+/, '')}`;

  try {
    return await fetchJson(`/pages${apiPath}`);
  } catch (error) {
    // A deleted page is a real 404, not an API outage.
    if (error.status === 404) return null;
    // On CI, fail the build rather than deploy a page list that is missing
    // pages created in the admin (or still contains deleted ones).
    if (process.env.CI) throw error;
    return fallbackPage(urlPath);
  }
}

/**
 * Every published page path ("/", "/about-us", "/accounts/bookkeeping", ...)
 * from the admin API. Used by generateStaticParams for the static export.
 * Throws if the API is unreachable so a build never silently drops pages.
 */
export async function getPagePaths() {
  const { data } = await fetchJson('/pages');
  const paths = new Set(['/']);
  for (const page of Array.isArray(data) ? data : []) {
    if (page?.path) paths.add(normalizePath(page.path));
  }
  return [...paths];
}
