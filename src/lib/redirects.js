import { normalizePath } from './pages';

const ADMIN_API_URL = (process.env.ADMIN_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

let cache;

/**
 * Active redirects from the admin "Redirects" module, keyed by normalised
 * source path. Used at build time (static export) and by the dev server.
 * On CI a failed API call fails the build, so a deploy never silently drops
 * redirects; locally it logs a warning and applies none.
 */
export async function getRedirects() {
  // Dev: cache briefly so edits in the admin show up without a dev-server restart.
  if (cache && (process.env.NODE_ENV === 'production' || Date.now() - cache.time < 30_000)) {
    return cache.rows;
  }

  let rows = [];
  try {
    const res = await fetch(`${ADMIN_API_URL}/redirects?_=${Date.now()}`, {
      // Must be cacheable: 'no-store' marks the route dynamic, which the static
      // export (dynamic = "error") rejects. Safe: the ?_ = Date.now() cache-bust
      // param makes the URL unique, so Next's data cache never reuses a stale
      // proxied/CDN-cached response.
      cache: 'force-cache',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`Admin API ${res.status} for redirects`);
    rows = (await res.json()).data ?? [];
  } catch (error) {
    if (process.env.CI) throw error;
    console.warn(`[redirects] ${error.message}; no redirects applied`);
  }

  cache = {
    time: Date.now(),
    rows: new Map(
      rows.map((row) => [normalizePath(row.source), { target: row.target, status: row.status_code }]),
    ),
  };
  return cache.rows;
}

/** { target, status } for a URL path, or null when it is not redirected. */
export async function findRedirect(path) {
  const redirects = await getRedirects();
  return redirects.get(normalizePath(path)) ?? null;
}

/** Source paths to pre-render (the homepage cannot be redirected). */
export async function getRedirectSourcePaths() {
  return [...(await getRedirects()).keys()].filter((path) => path !== '/');
}
