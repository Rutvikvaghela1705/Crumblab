// Zero-framework static build: src/ -> plain HTML, one CSS file, one JS file.
//   npm run build   one-off production build
//   npm run dev     rebuild on change, serve on http://localhost:4321
import { build } from 'esbuild';
import { watch } from 'node:fs';
import { writeFile, readdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = import.meta.dirname;
const dev = process.argv.includes('--watch');

async function assets() {
  await build({
    entryPoints: { 'js/site': 'src/scripts/main.js', 'css/site': 'src/styles/main.css' },
    outdir: 'assets',
    bundle: true,
    minify: !dev,
    format: 'iife',
    target: ['es2020', 'safari15', 'chrome100', 'firefox100'],
    external: ['../fonts/*', '../img/*'],
    legalComments: 'none',
    absWorkingDir: ROOT,
  });
}

async function pages() {
  // A changed page may import changed modules, so dev renders in a fresh process.
  const { SITE } = await import(pathToFileURL(join(ROOT, 'src/site.mjs')));
  const { layout } = await import(pathToFileURL(join(ROOT, 'src/layout.mjs')));
  const files = (await readdir(join(ROOT, 'src/pages'))).filter((f) => f.endsWith('.mjs'));
  const urls = [];
  for (const f of files) {
    const { default: page } = await import(pathToFileURL(join(ROOT, 'src/pages', f)));
    const name = f.replace('.mjs', '.html');
    await writeFile(join(ROOT, name), layout({ ...page, file: name }));
    if (!page.noindex) urls.push(name === 'index.html' ? '' : name);
  }
  await writeFile(join(ROOT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.origin}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  await writeFile(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /_archive/\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
  return files.length;
}

if (process.argv.includes('--pages-only')) {
  await pages();
} else {
  await assets();
  console.log(`Built ${await pages()} pages.`);
}

if (dev) {
  const { execFile } = await import('node:child_process');
  let timer;
  watch(join(ROOT, 'src'), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      assets().catch((e) => console.error(e.message));
      execFile(process.execPath, ['build.mjs', '--pages-only'], { cwd: ROOT }, (e, _o, err) => console.log(e ? err : 'Rebuilt.'));
    }, 80);
  });
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain' };
  createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = resolve(join(ROOT, path));
    try {
      if (!file.startsWith(ROOT + sep)) throw new Error('outside root');
      const data = await readFile(file);
      const head = { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-store' };
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
      if (m && m[1]) {
        const start = +m[1], end = m[2] ? Math.min(+m[2], data.length - 1) : data.length - 1;
        res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${data.length}` });
        return res.end(data.subarray(start, end + 1));
      }
      res.writeHead(200, head).end(data);
    } catch {
      res.writeHead(404, { 'content-type': 'text/html' }).end(await readFile(join(ROOT, '404.html')));
    }
  }).listen(4321, '127.0.0.1', () => console.log('http://localhost:4321'));
}
