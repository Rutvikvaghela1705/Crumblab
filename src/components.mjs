import { SITE, NAV, FILMS, LAYERS } from './site.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Button with the logo's shattering corner. tone: ink | butter | white | line */
export const button = (label, href, tone = 'ink', attrs = '') => {
  const inner = `<span class="btn__crumbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="btn__label">${label}</span>`;
  return href
    ? `<a class="btn btn--${tone}" href="${href}" data-magnetic ${attrs}>${inner}</a>`
    : `<button class="btn btn--${tone}" type="button" data-magnetic ${attrs}>${inner}</button>`;
};

/** Text link whose letters stretch on hover without moving its neighbours. */
export const stretch = (label, href, attrs = '') =>
  `<a class="stretch" href="${href}" data-text="${esc(label)}" ${attrs}><span>${label}</span></a>`;

export const header = (file) => `
<a class="skip" href="#main">Skip to content</a>
<header class="header" data-header>
  <a class="header__logo" href="index.html" aria-label="${SITE.name}, home"><img src="assets/img/logo.webp" width="560" height="144" alt=""></a>
  <nav class="header__nav" aria-label="Main">
    ${NAV.map(([l, h]) => stretch(l, h, file === h ? 'aria-current="page"' : '')).join('\n    ')}
  </nav>
  ${button('Let’s talk', '#contact', 'ink', 'data-header-cta')}
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu"><span class="vh">Menu</span><i></i><i></i></button>
</header>
<div class="menu" id="menu" data-menu inert>
  <nav aria-label="Mobile">
    ${[['Home', 'index.html'], ...NAV].map(([l, h]) => `<a href="${h}"${file === h ? ' aria-current="page"' : ''}>${l}</a>`).join('\n    ')}
    <a href="#contact">Let’s talk</a>
  </nav>
  <p><a href="mailto:${SITE.email}">${SITE.email}</a><a href="tel:${SITE.phone.replace(/\s/g, '')}">${SITE.phone}</a></p>
</div>`;

export const film = (f, i) => `
<li class="film" data-film="${i}" style="--tone:${f.tone}">
  <button class="film__hit" type="button" aria-label="Play ${esc(f.client)}, ${esc(f.title)}">
    <span class="film__media"><video muted loop playsinline preload="none" poster="assets/img/posters/${f.id}.webp" data-src="assets/media/${f.id}-preview.mp4" aria-hidden="true" tabindex="-1"></video></span>
    <span class="film__spine" aria-hidden="true">${f.client}</span>
    <span class="film__info" aria-hidden="true">
      <span class="film__client">${f.client}</span>
      <span class="film__title">${f.title}. ${f.type}.</span>
      <span class="film__play">Play with sound</span>
    </span>
  </button>
</li>`;

export const player = () => `
<dialog class="player" data-player aria-label="Film player">
  <div class="player__frame"><video controls playsinline preload="none" data-player-video></video></div>
  <div class="player__info">
    <p class="player__type" data-player-type></p>
    <h2 data-player-client></h2>
    <p data-player-text></p>
    <div class="player__nav">
      <button class="textbtn" type="button" data-player-prev>Previous film</button>
      <button class="textbtn" type="button" data-player-next>Next film</button>
    </div>
    ${button('Make one for my brand', '#contact', 'butter', 'data-player-contact')}
  </div>
  <button class="player__close" type="button" data-player-close><span class="vh">Close player</span></button>
</dialog>
<script type="application/json" id="films">${JSON.stringify(FILMS).replace(/</g, '\\u003c')}</script>`;

const field = (id, label, control, opt = '') => `
<div class="field" data-field>
  <label for="${id}">${label}${opt ? ` <small>${opt}</small>` : ''}</label>
  ${control}
  <p class="field__error" id="${id}-error" hidden></p>
</div>`;

export const contact = ({ title = 'Got something big cooking?', text = 'Tell us the problem. We’ll tell you exactly how we’d approach it.' } = {}) => `
<section class="contact" id="contact" data-theme="butter" aria-labelledby="contact-title">
  <div class="contact__head wrap">
    <h2 class="display" id="contact-title" data-settle>${title}</h2>
    <p class="lede">${text}</p>
  </div>
  <div class="contact__body wrap">
    <div class="contact__cake">
      <div class="cake-anchor" data-cake="whole"></div>
      <p class="contact__tally" data-tally aria-hidden="true">Fill in the form. Finish the cake.</p>
    </div>
    <form class="form" data-form data-endpoint="${esc(SITE.formEndpoint)}" data-email="${SITE.email}" data-whatsapp="${SITE.whatsapp}" novalidate>
      <div class="form__row">
        ${field('f-name', 'Your name', '<input id="f-name" name="name" type="text" autocomplete="name" required maxlength="80">')}
        ${field('f-email', 'Work email', '<input id="f-email" name="email" type="email" autocomplete="email" required maxlength="120">')}
      </div>
      ${field('f-company', 'Brand or company', '<input id="f-company" name="company" type="text" autocomplete="organization" required maxlength="120">')}
      <fieldset class="field" data-field>
        <legend>What are you hungry for?</legend>
        <div class="chips">
          ${[...LAYERS.map((l) => l.name), 'A whole cake', 'Not sure yet'].map((n, i) => `<label class="chip"><input type="checkbox" name="need" value="${n === 'A whole cake' ? 'All three' : n}"${i === 0 ? ' id="f-need"' : ''}><span>${n}</span></label>`).join('')}
        </div>
        <p class="field__error" id="f-need-error" hidden></p>
      </fieldset>
      ${field('f-message', 'What’s the problem we’re solving?', '<textarea id="f-message" name="message" rows="4" required maxlength="2000"></textarea>')}
      <div class="trap" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="form__end">
        <button class="btn btn--ink btn--big" type="submit" data-magnetic data-submit><span class="btn__crumbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="btn__label">Let’s make it happen</span></button>
        <p>Rather just talk? <a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp us</a> or write to <a href="mailto:${SITE.email}">${SITE.email}</a></p>
      </div>
      <div class="form__status" data-status role="status" tabindex="-1" hidden></div>
    </form>
  </div>
</section>`;

export const footer = () => `
<footer class="footer" data-theme="ink">
  <div class="wrap footer__top">
    <img class="footer__logo" src="assets/img/logo.webp" width="560" height="144" alt="${SITE.name}" loading="lazy">
    <div class="footer__cols">
      <nav aria-label="Footer"><h2>Site</h2><ul><li><a href="index.html">Home</a></li>${NAV.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}<li><a href="${SITE.blog}">Blog</a></li></ul></nav>
      <nav aria-label="Services"><h2>Services</h2><ul>${LAYERS.map((l) => `<li><a href="services.html#${l.id}">${l.name}</a></li>`).join('')}<li><a href="services.html#ai-production">AI production</a></li></ul></nav>
      <div><h2>Talk to us</h2><ul><li><a href="mailto:${SITE.email}">${SITE.email}</a></li><li><a href="tel:${SITE.phone.replace(/\s/g, '')}">${SITE.phone}</a></li><li><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li><li>Surat, Gujarat</li></ul></div>
      <div><h2>Follow</h2><ul>${SITE.social.map(([l, h]) => `<li><a href="${h}" target="_blank" rel="noopener">${l}</a></li>`).join('')}</ul></div>
    </div>
  </div>
  <p class="footer__line" data-squish aria-label="Always save room."><span aria-hidden="true">Always save room.</span></p>
  <div class="wrap footer__end"><p>© ${new Date().getFullYear()} ${SITE.name}. All rights reserved.</p><a href="#top">Back to top</a></div>
</footer>`;
