import { FILMS, PAGES, CLIENTS, STEPS, LAYERS } from '../site.mjs';
import { button, stretch, film } from '../components.mjs';

const wedge = (i) => {
  // One 72 degree slice of a 1000-unit disc, pointing up.
  const R = 500, a = Math.PI / 5;
  const x = Math.sin(a) * R, y = Math.cos(a) * R;
  return `<g class="plate__slice" data-slice="${i}" transform="rotate(${i * 72})"><g class="plate__pull"><path d="M0 0L${(-x).toFixed(2)} ${(-y).toFixed(2)}A${R} ${R} 0 0 1 ${x.toFixed(2)} ${(-y).toFixed(2)}Z"/><text y="-352" text-anchor="middle"${STEPS[i].name.length > 5 ? ' class="is-long"' : ''}>${STEPS[i].name}</text></g></g>`;
};

export default {
  title: 'Cheesecake Digital | Original shows, films and social that sell',
  description: 'Cheesecake Digital is a creator-led marketing agency in Surat. We make original series, films and social campaigns people choose to watch, then put them in front of the people who buy.',
  films: true,
  body: `
<section class="hero" data-bg="butter" data-theme="butter" data-cake-scene="hero">
  <h1 class="hero__title" data-hero-title aria-label="Nobody skips dessert."><span aria-hidden="true">Nobody</span> <span aria-hidden="true">skips</span> <span aria-hidden="true">dessert.</span></h1>
  <div class="hero__copy" data-hero-fade>
    <p class="lede">We’re a marketing agency that makes the part people come back for: original shows, films and social, cooked up under one roof and served to the people who buy.</p>
    <div class="actions">
      ${button('Let’s work together', '#contact', 'ink')}
      ${stretch('Explore our work', '#work', 'data-underline')}
    </div>
  </div>
  <button class="hero__cake cake-anchor" type="button" data-cake="hero" data-bite aria-describedby="bite-note"><span class="vh">Take a bite of the cheesecake</span></button>
  <p class="hero__note" id="bite-note" data-bite-note data-hero-fade>Go on, take a bite.</p>
</section>

<section class="intro" data-bg="butter" data-theme="butter" data-cake-scene="intro" aria-labelledby="intro-title">
  <div class="wrap intro__grid">
    <div class="intro__text">
      <h2 class="statement" id="intro-title" data-fill>We’re the marketing agency for brands that would rather be watched than scrolled past.</h2>
      <div class="intro__more">
        <p>Cheesecake Digital is creator-led and based in Surat. Real people sit at the centre of every campaign, and AI makes them faster. One team dreams it up, shoots it and gets it seen.</p>
        ${stretch('Meet the agency', 'about.html', 'data-underline')}
      </div>
    </div>
    <div class="cake-anchor intro__cake" data-cake="intro"></div>
  </div>
</section>

<section class="layers" id="services" data-cake-scene="layers" aria-labelledby="layers-title">
  <div class="layers__stage"><div class="cake-anchor" data-cake="layers"></div></div>
  <div class="layers__panels">
    ${LAYERS.map((l, i) => `
    <article class="layer" data-bg="${l.bg}" data-theme="${l.bg}" data-layer="${i}" data-cake-scene="layers">
      <div class="cake-anchor layer__cake" data-cake="layers"></div>
      <div class="layer__in">
        ${i === 0 ? '<h2 class="layers__title" id="layers-title">Three layers. You can order one, but they’re better together.</h2>' : ''}
        <p class="layer__part">${l.part}</p>
        <h3 class="display" data-settle>${l.name}</h3>
        <p class="layer__line">${l.line}</p>
        <p class="layer__text">${l.text}</p>
        <ul class="layer__items">${l.items.map((x) => `<li>${x}</li>`).join('')}</ul>
        ${button(l.cta, `services.html#${l.id}`, l.bg === 'ink' ? 'butter' : 'ink')}
      </div>
    </article>`).join('')}
  </div>
</section>

<section class="work cut" id="work" data-theme="ink" data-cut aria-labelledby="work-title">
  <div class="wrap work__head">
    <h2 class="display" id="work-title" data-settle>Here’s some we made earlier.</h2>
    <p class="lede">Five films from the Studios kitchen. <span class="if-hover">Point at a slice to watch it, click to hear it.</span><span class="if-touch">Swipe through, then tap to hear one.</span></p>
  </div>
  <ul class="films" data-films>${FILMS.map(film).join('')}</ul>
  <div class="wrap work__end">${button('See all our work', 'work.html', 'butter')}</div>
</section>

<section class="clients" data-theme="white" aria-labelledby="clients-title">
  <div class="wrap clients__grid">
    <h2 class="clients__title" id="clients-title">Brands that have had a slice.</h2>
    <ul class="logos" data-logos>${CLIENTS.map(([f, n]) => `<li><img src="assets/img/logos/${f}.webp" alt="${n}" width="300" height="130" loading="lazy"></li>`).join('')}</ul>
  </div>
</section>

<section class="own" data-theme="white" aria-labelledby="own-title">
  <div class="wrap">
    <div class="own__head">
      <h2 class="display" id="own-title" data-settle>We eat our own cooking.</h2>
      <p class="lede">Before we promise to grow your audience, look at ours. We started these pages, we run them and we own them. Together they have 596K+ followers.</p>
    </div>
    <ul class="own__pages">
      ${PAGES.map((p) => {
        const inner = `<span class="own__name">${p.name}</span><span class="own__count">${p.followers}</span><span class="own__detail">${p.ig} Instagram views and ${p.yt} YouTube views in 90 days${p.url ? '<b> View on Instagram</b>' : ''}</span>`;
        return `<li class="own__row own__row--${p.size}">${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${inner}</a>` : `<div>${inner}</div>`}</li>`;
      }).join('')}
    </ul>
    <p class="own__source">Type size follows audience size. Followers combined across Instagram, Facebook and YouTube. Insights as of 14 October 2026.</p>
  </div>
</section>

<section class="why" data-theme="pink" aria-labelledby="why-title">
  <div class="wrap">
    <h2 class="display" id="why-title" data-settle>Why order from us?</h2>
    <dl class="stairs">
      <div data-rise><dt>You keep the leftovers</dt><dd>The shows, characters and pages we build belong to your brand. They keep bringing people in after the campaign budget runs out.</dd></div>
      <div data-rise><dt>One kitchen</dt><dd>Strategy, production and distribution sit with one team. No relay race between five vendors, and no idea watered down at each handover.</dd></div>
      <div data-rise><dt>People first, AI second</dt><dd>AI is a tool in our kit, like a camera. It speeds up the making. Taste, story and judgement stay with the humans.</dd></div>
    </dl>
  </div>
</section>

<section class="recipe" data-theme="berry" data-recipe aria-labelledby="recipe-title">
  <div class="recipe__stage">
    <h2 class="recipe__title" id="recipe-title">How it gets made</h2>
    <ol class="recipe__steps">${STEPS.map((s, i) => `<li data-step="${i}"><h3>${s.name}</h3><p>${s.text}</p></li>`).join('')}</ol>
    <svg class="plate" viewBox="-540 -540 1080 1080" aria-hidden="true" data-plate><g data-plate-turn>${STEPS.map((_, i) => wedge(i)).join('')}</g></svg>
  </div>
</section>
`,
};
