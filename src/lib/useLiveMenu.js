'use client';

import { useEffect, useState } from 'react';
import { normaliseItems } from './menu';

/**
 * The live site is a static export (plain HTML on LiteSpeed, no Next.js
 * server), so the menu baked in at build time never changes on its own.
 * This hook loads the menu from the public admin API in the browser, then
 * checks again every few seconds and whenever the tab is focused again, so
 * edits made in the admin Menu Manager appear without a rebuild or reload.
 *
 * Set NEXT_PUBLIC_ADMIN_API_URL (e.g. https://admin.taxaccolega.co.uk/public/api,
 * or http://127.0.0.1:8000/api for local development).
 * If it is unset or a request fails, the last known menu is kept.
 */
const PUBLIC_API = (process.env.NEXT_PUBLIC_ADMIN_API_URL || '').replace(/\/+$/, '');
const REFRESH_MS = 15000;

export default function useLiveMenu(initialItems) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    if (!PUBLIC_API) return undefined;

    let controller = null;
    let lastSignature = '';

    const load = () => {
      if (controller) controller.abort();
      controller = new AbortController();

      fetch(`${PUBLIC_API}/header-menu?_=${Date.now()}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`API ${res.status}`))))
        .then(({ data }) => {
          const live = normaliseItems(data);
          if (live.length === 0) return;
          const signature = JSON.stringify(live);
          if (signature === lastSignature) return;
          lastSignature = signature;
          setItems(live);
        })
        .catch(() => {});
    };

    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };

    load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', load);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', load);
      if (controller) controller.abort();
    };
  }, []);

  return items;
}
