/**
 * After `next build`, write the admin's redirects into out/.htaccess as real
 * server-side rules, so visitors and search engines get a true 301/302 and never
 * load the old page. The block is placed before every other rule, so it wins over
 * any file that still exists under the old path.
 *
 * Source: GET {ADMIN_API_URL}/redirects (active redirects only).
 * On CI (CI=true) any failure fails the build; locally it only warns.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
const HTACCESS = path.join(OUT, '.htaccess');
const BEGIN = '# BEGIN taxaccolega redirects (generated from the admin, do not edit)';
const END = '# END taxaccolega redirects';
const CI = process.env.CI === 'true';

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = raw.trim().replace(/^["']|["']$/g, '');
  }
}

loadEnvFile(path.join(ROOT, '.env.production'));

const API = (process.env.ADMIN_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** One Apache rule per redirect. Source "/tide" matches "/tide" and "/tide/". */
function ruleFor({ source, target, status_code: status }) {
  const pattern = `^${escapeRegex(source.replace(/^\//, ''))}/?$`;
  return `RewriteRule ${pattern} ${target} [R=${status},L]`;
}

function isUsable(row) {
  return (
    typeof row?.source === 'string' &&
    typeof row?.target === 'string' &&
    /^\/[^\s]*$/.test(row.source) &&
    /^(\/|https?:\/\/)\S+$/.test(row.target) &&
    [301, 302, 307, 308].includes(Number(row.status_code))
  );
}

async function fetchRedirects() {
  const res = await fetch(`${API}/redirects?_=${Date.now()}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Admin API ${res.status} for ${API}/redirects`);
  const json = await res.json();
  return Array.isArray(json.data) ? json.data : [];
}

async function main() {
  let rows;
  try {
    rows = await fetchRedirects();
  } catch (error) {
    if (CI) throw error;
    console.warn(`[redirects] ${error.message}; .htaccess left unchanged`);
    return;
  }

  if (!existsSync(HTACCESS)) {
    if (CI) throw new Error(`Missing ${HTACCESS}; cannot publish redirects`);
    console.warn('[redirects] out/.htaccess not found; skipped');
    return;
  }

  const usable = rows.filter(isUsable);
  const skipped = rows.length - usable.length;
  const block = [BEGIN, ...usable.map(ruleFor), END].join('\n') + '\n';

  // Remove any previous block, then insert the new one right after the first RewriteEngine line.
  const previous = new RegExp(`${escapeRegex(BEGIN)}[\\s\\S]*?${escapeRegex(END)}\\n?`);
  let text = readFileSync(HTACCESS, 'utf8').replace(previous, '');

  if (/^RewriteEngine On\s*$/m.test(text)) {
    text = text.replace(/^RewriteEngine On\s*$/m, (line) => `${line}\n${block}`);
  } else {
    text = `RewriteEngine On\n${block}\n${text}`;
  }

  writeFileSync(HTACCESS, text);
  console.log(`[redirects] wrote ${usable.length} redirect rule(s) to out/.htaccess${skipped ? ` (skipped ${skipped} invalid)` : ''}`);
}

main().catch((error) => {
  console.error(`[redirects] ${error.message}`);
  process.exit(1);
});
