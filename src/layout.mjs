import { SITE } from './site.mjs';
import { header, footer, contact, player, esc } from './components.mjs';

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.origin,
  logo: `${SITE.origin}/assets/img/icon-512.png`, email: SITE.email, telephone: SITE.phone.replace(/\s/g, ''),
  address: { '@type': 'PostalAddress', addressLocality: 'Surat', addressRegion: 'Gujarat', addressCountry: 'IN' },
  sameAs: SITE.social.map(([, u]) => u),
};

export const layout = ({ title, description, body, file, bg = 'butter', films = false, contactCopy, noindex = false }) => {
  const url = `${SITE.origin}/${file === 'index.html' ? '' : file}`;
  return `<!doctype html>
<html lang="en-IN" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#FFC700">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.origin}/assets/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preload" href="assets/fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(org)}</script>
</head>
<body data-bg-now="${bg}">
${header(file)}
<canvas class="cake" data-cake-canvas aria-hidden="true"></canvas>
<main id="main">
${body}
${contact(contactCopy)}
</main>
${footer()}
${films ? player() : ''}
<script src="assets/js/site.js" defer onerror="document.documentElement.classList.remove('js')"></script>
</body>
</html>
`;
};
