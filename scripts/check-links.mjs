// Verifies every local link, anchor and asset in the built pages.
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
const root = join(import.meta.dirname, '..');
const pages = (await readdir(root)).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(await Promise.all(pages.map(async (p) => [p, await readFile(join(root, p), 'utf8')])));
const ids = Object.fromEntries(pages.map((p) => [p, new Set([...html[p].matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let bad = 0, n = 0;
for (const p of pages) {
  if (ids[p].size !== [...html[p].matchAll(/\sid="([^"]+)"/g)].length) { console.log(`${p}: duplicate id`); bad++; }
  for (const [, url] of html[p].matchAll(/\s(?:href|src|poster|data-src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:)/.test(url)) continue;
    n++;
    const [file, hash] = url.split('#'), target = file || p;
    try { await access(join(root, target)); } catch { console.log(`${p}: missing ${url}`); bad++; continue; }
    if (hash && html[target] && !ids[target].has(hash)) { console.log(`${p}: no #${hash} in ${target}`); bad++; }
  }
}
console.log(`${n} local references checked, ${bad} broken.`);
process.exit(bad ? 1 : 0);
