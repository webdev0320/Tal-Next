/**
 * `next build` writes the static export into out/ but never deletes files that
 * are no longer produced. Without this step a page deleted in the admin keeps
 * its old .html file (and a renamed page keeps both URLs) when the build runs
 * on a machine that already has an out/ folder, e.g. a manual/local deploy.
 *
 * CI checks out a clean workspace, but cleaning here makes every build -- CI or
 * local -- match the CMS exactly.
 */
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');

rmSync(OUT, { recursive: true, force: true });
console.log('[clean] removed out/ before build');
