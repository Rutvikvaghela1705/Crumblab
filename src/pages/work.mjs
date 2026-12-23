import { FILMS, PAGES, CLIENTS } from '../site.mjs';
import { button, stretch } from '../components.mjs';

export default {
  title: 'Our work | Cheesecake Digital',
  description: 'Films for brunbae, AARKA and more, plus the Instagram and YouTube pages Cheesecake Digital built and runs itself.',
  films: true, bg: 'ink',
  contactCopy: { title: 'Yours could be next in the oven.', text: 'Tell us what you want people to watch. We’ll tell you how we’d make it.' },
  body: `
<section class="page-hero page-hero--reel" data-theme="ink">
  <video class="reel" muted loop playsinline autoplay preload="metadata" poster="assets/img/posters/showreel.webp" src="assets/media/showreel-preview.mp4" aria-hidden="true" data-ambient></video>
  <div class="wrap">
    <h1 class="display display--xl" data-settle>Watch this.</h1>
    <p class="lede">Films we shot, worlds we generated and pages we grew from nothing.</p>
    ${button('Play the showreel', null, 'butter', 'data-reel')}
  </div>
</section>

<section class="reels" data-theme="ink" aria-label="Films">
  ${FILMS.map((f, i) => `
  <article class="case case--${i % 2 ? 'r' : 'l'}" id="${f.id}" style="--tone:${f.tone}">
    <button class="case__media" type="button" data-open-film="${i}" aria-label="Play ${f.client}, ${f.title}"><video muted loop playsinline preload="none" poster="assets/img/posters/${f.id}.webp" data-src="assets/media/${f.id}-preview.mp4" data-inview aria-hidden="true" tabindex="-1"></video></button>
    <div class="case__text">
      <h2 class="display" data-settle>${f.client}</h2>
      <p class="case__title">${f.client === f.title ? '' : `${f.title}. `}${f.type}.</p>
      <p class="lede">${f.text}</p>
      ${button('Play with sound', null, 'white', `data-open-film="${i}"`)}
    </div>
  </article>`).join('')}
</section>

<section class="own" data-theme="white" aria-labelledby="own-title">
  <div class="wrap">
    <div class="own__head"><h2 class="display" id="own-title" data-settle>Pages we grew.</h2><p class="lede">Cheesecake Originals, made for ourselves. We started these pages, we run them and we own them.</p></div>
    <ul class="own__pages">
      ${PAGES.map((p) => { const inner = `<span class="own__name">${p.name}</span><span class="own__count">${p.followers}</span><span class="own__detail">${p.ig} Instagram views and ${p.yt} YouTube views in 90 days${p.url ? '<b> View on Instagram</b>' : ''}</span>`; return `<li class="own__row own__row--${p.size}">${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${inner}</a>` : `<div>${inner}</div>`}</li>`; }).join('')}
    </ul>
    <p class="own__source">Type size follows audience size. Followers combined across Instagram, Facebook and YouTube. Insights as of 14 October 2026.</p>
  </div>
</section>

<section class="clients" data-theme="white" aria-labelledby="clients-title">
  <div class="wrap clients__grid">
    <h2 class="clients__title" id="clients-title">Brands that have had a slice.</h2>
    <ul class="logos" data-logos>${CLIENTS.map(([f, n]) => `<li><img src="assets/img/logos/${f}.webp" alt="${n}" width="300" height="130" loading="lazy"></li>`).join('')}</ul>
  </div>
</section>`,
};
