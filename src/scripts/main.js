import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createCake } from './cake.js';
import { initForm } from './form.js';
import { initFilms } from './films.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement, body = document.body;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Smooth scroll (mouse and trackpad only; touch keeps its native feel) */
let lenis = null;
if (!reduced && fine) {
  lenis = new Lenis({ lerp: 0.12, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (el, focus = true) => {
  const done = () => { if (focus && el !== root) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } };
  if (lenis) lenis.scrollTo(el === root ? 0 : el, { duration: 1.3, onComplete: done, force: true });
  else { el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); done(); }
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const el = a.hash === '#top' ? root : document.getElementById(a.hash.slice(1));
  if (!el) return;
  e.preventDefault(); closeMenu(); scrollTo(el);
  if (a.hash !== '#top') history.pushState(null, '', a.hash);
});

/* Cake */
const canvas = $('[data-cake-canvas]');
const cake = canvas && createCake(canvas, { reduced });
if (!cake) root.classList.add('no-cake');

const biteBtn = $('[data-bite]');
if (biteBtn && cake) {
  const note = $('[data-bite-note]');
  let bites = 0, timer;
  const lines = ['Good, isn’t it?', 'Have a bit more.', 'We won’t tell anyone.', 'You’re hooked. That’s the idea.'];
  const bite = (x, y) => {
    const left = cake.bite(x, y);
    note.textContent = left < 0.12 ? 'All gone. Here’s another.' : lines[Math.min(bites, lines.length - 1)];
    bites++; clearTimeout(timer);
    timer = setTimeout(() => { cake.regrow(); bites = 0; note.textContent = 'Go on, take a bite.'; }, left < 0.12 ? 1300 : 6000);
  };
  biteBtn.addEventListener('click', (e) => {
    const r = biteBtn.getBoundingClientRect();
    // Keyboard presses have no coordinates: nibble somewhere new each time.
    if (e.detail === 0) bite(r.left + r.width * (0.25 + ((bites * 0.37) % 0.55)), r.top + r.height * (0.45 + ((bites * 0.23) % 0.25)));
    else bite(e.clientX, e.clientY);
  });
}
initForm(cake);
initFilms({ reduced, lenis });

/* Header: colour follows the section underneath, hides on the way down */
const header = $('[data-header]');
const themed = $$('[data-theme]'), bgs = $$('[data-bg]'), layers = $$('[data-layer]');
let lastY = scrollY, ticking = false;
const onScroll = () => {
  ticking = false;
  const y = scrollY, line = header.offsetHeight / 2, mid = innerHeight * 0.55;
  const under = (list, at) => { let hit = null; for (const s of list) { const r = s.getBoundingClientRect(); if (r.top <= at && r.bottom > at) hit = s; } return hit; };
  const t = under(themed, line)?.dataset.theme;
  if (t) header.dataset.on = t;
  const bg = under(bgs, mid)?.dataset.bg;
  if (bg && body.dataset.bgNow !== bg) body.dataset.bgNow = bg;
  if (layers.length) cake?.setActive(layers.indexOf(under(layers, innerHeight * 0.6)));
  if (Math.abs(y - lastY) > 6) { header.classList.toggle('is-hidden', y > lastY && y > 200 && !root.classList.contains('menu-open')); lastY = y; }
  header.classList.toggle('is-scrolled', y > 40);
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
onScroll();
$$('[data-peek]').forEach((a) => { const on = () => cake?.setActive(+a.dataset.peek), off = () => cake?.setActive(-1); a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); });

/* Mobile menu */
const menu = $('[data-menu]'), burger = $('.burger');
const setMenu = (open) => {
  root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); menu.inert = !open;
  $('#main').inert = open; $('.footer').inert = open; $('.vh', burger).textContent = open ? 'Close menu' : 'Menu';
  if (open) { lenis?.stop(); header.classList.remove('is-hidden'); $('a', menu).focus(); } else lenis?.start();
};
function closeMenu() { if (root.classList.contains('menu-open')) setMenu(false); }
burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { closeMenu(); burger.focus(); } });
matchMedia('(min-width: 60em)').addEventListener('change', closeMenu);

/* Magnetic buttons */
if (fine && !reduced) $$('[data-magnetic]').forEach((b) => {
  const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
  b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.22); y((e.clientY - r.top - r.height / 2) * 0.32); });
  b.addEventListener('pointerleave', () => { x(0); y(0); });
});

/* Logo wall: every cell is always a real client; hidden ones rotate in */
const logos = $('[data-logos]');
if (logos) {
  const all = [...logos.children], size = () => (innerWidth < 720 ? 9 : innerWidth < 1100 ? 12 : 15);
  let shown = size();
  const apply = () => all.forEach((li, i) => { li.hidden = i >= shown; });
  if (reduced) { logos.classList.add('is-all'); } else {
    apply();
    gsap.from(all.filter((li) => !li.hidden), { y: 28, opacity: 0, scale: 0.92, duration: 0.6, ease: 'back.out(1.4)', stagger: { amount: 0.55, from: 'start' }, clearProps: 'transform,opacity', scrollTrigger: { trigger: logos, start: 'top 85%', once: true } });
    addEventListener('resize', () => { if (size() !== shown) { shown = size(); apply(); } });
    let visible = false, hold = false, turn = 0;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(logos);
    logos.addEventListener('pointerenter', () => { hold = true; }); logos.addEventListener('pointerleave', () => { hold = false; });
    setInterval(() => {
      if (!visible || hold || document.hidden) return;
      const now = [...logos.children].filter((l) => !l.hidden), pool = [...logos.children].filter((l) => l.hidden);
      const out = now[(turn * 7) % now.length], next = pool[0]; turn++;
      if (!next) return;
      gsap.to(out.firstElementChild, { yPercent: -60, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete() {
        gsap.set(out.firstElementChild, { clearProps: 'all' });
        next.hidden = false; out.replaceWith(next); out.hidden = true; logos.append(out);
        gsap.from(next.firstElementChild, { yPercent: 60, opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'all' });
      } });
    }, 1400);
  }
}

/* Motion. Everything below is enhancement: without it the page reads top to bottom. */
const W = (w) => `"wdth" ${w}, "wght" 900`;
const start = () => {
  if (reduced) { root.classList.add('is-ready'); return; }

  // Hero title: letters arrive squashed, then settle
  const title = $('[data-hero-title]');
  if (title) {
    const words = $$(':scope > span', title), chars = words.flatMap((w) => SplitText.create(w, { type: 'chars', charsClass: 'char', aria: 'none' }).chars);
    gsap.set(title, { visibility: 'visible' });
    gsap.timeline({ onComplete: () => squishable(title, chars) })
      .from(chars, { yPercent: 115, duration: 0.95, ease: 'back.out(1.5)', stagger: 0.028 }, 0.05)
      .fromTo(chars, { fontVariationSettings: W(50) }, { fontVariationSettings: W(100), duration: 1.1, ease: 'elastic.out(1, .6)', stagger: 0.028 }, 0.12)
      .fromTo('[data-hero-fade]', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12 }, 0.65);
    gsap.to(title, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  root.classList.add('is-ready');

  $$('[data-settle]').forEach((el) => {
    SplitText.create(el, { type: 'words', wordsClass: 'word', mask: 'words', autoSplit: true, onSplit: (s) => {
      // Hold each word's final width, so squashed letters never re-wrap the line.
      const widths = s.masks.map((m) => Math.ceil(m.getBoundingClientRect().width * 10) / 10);
      s.masks.forEach((m, i) => { m.style.boxSizing = 'border-box'; m.style.width = `${widths[i]}px`; });
      return gsap.from(s.words, {
      yPercent: 108, fontVariationSettings: W(62), duration: 1, ease: 'back.out(1.3)', stagger: 0.05, clearProps: 'fontVariationSettings',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    }); } });
  });
  $$('[data-fill]').forEach((el) => {
    SplitText.create(el, { type: 'words', autoSplit: true, onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 48%', scrub: true } }) });
  });
  $$('[data-rise]').forEach((el) => gsap.from(el, { y: 46, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  $$('[data-drift]').forEach((el, i) => gsap.fromTo(el, { yPercent: 10 + i * 7 }, { yPercent: -10 - i * 7, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.own__row').forEach((el) => gsap.from(el.querySelector('.own__name'), { fontVariationSettings: W(50), ease: 'none', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 80%', scrub: 0.3 } }));
  // The knife: dark sections arrive on the slant of the logo, then level out
  $$('[data-cut]').forEach((el) => gsap.fromTo(el, { '--cut': 1 }, { '--cut': 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 8%', scrub: true } }));
  $$('[data-squish]').forEach((el) => gsap.fromTo(el, { fontVariationSettings: W(50), scaleY: 1.5 }, { fontVariationSettings: W(100), scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 92%', scrub: 0.3 } }));
  $$('.case').forEach((el) => gsap.fromTo($('.case__media', el), { clipPath: 'polygon(50% 30%, 50% 30%, 50% 100%, 50% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 72%', once: true } }));

  // The recipe: a turntable that brings each slice to the top
  const recipe = $('[data-recipe]');
  if (recipe) {
    recipe.classList.add('is-live');
    const steps = $$('[data-step]', recipe), slices = $$('.plate__pull', recipe), turn = $('[data-plate-turn]', recipe);
    let now = -1;
    const pick = (n) => {
      if (n === now) return; now = n;
      steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
      slices.forEach((s, i) => gsap.to(s, { y: i === n ? -26 : 0, duration: 0.6, ease: 'back.out(2.2)', overwrite: true }));
    };
    const spin = gsap.to(turn, { rotation: -72 * (steps.length - 1), svgOrigin: '0 0', ease: 'none', paused: true });
    const to = gsap.quickTo(spin, 'progress', { duration: 0.55, ease: 'power3' });
    ScrollTrigger.create({ trigger: recipe, start: 'top top', end: 'bottom bottom', onUpdate(self) {
      // Rest on each step, move between them
      const p = self.progress * steps.length, i = Math.min(steps.length - 1, Math.floor(p)), f = Math.min(1, Math.max(0, (p - i - 0.62) / 0.38));
      to(Math.min(1, (i + (i < steps.length - 1 ? f * f * (3 - 2 * f) : 0)) / (steps.length - 1)));
      pick(Math.min(steps.length - 1, i + (f > 0.5 && i < steps.length - 1 ? 1 : 0)));
    } });
    pick(0);
  }
};

/* Hero letters widen under the cursor and squeeze their neighbours */
function squishable(title, chars) {
  if (!fine) return;
  const set = chars.map((c) => { const o = { w: 100 }; return { c, to: gsap.quickTo(o, 'w', { duration: 0.45, ease: 'power3', onUpdate: () => { c.style.fontVariationSettings = W(o.w.toFixed(1)); } }) }; });
  const move = (e) => set.forEach(({ c, to }) => { const r = c.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * 1.4) / (r.height || 1); to(d < 1.5 ? 100 + 34 * (1 - d / 1.5) - (d > 0.7 ? 14 : 0) : 100); });
  title.addEventListener('pointermove', move);
  title.addEventListener('pointerleave', () => set.forEach(({ to }) => to(100)));
}

Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => {
  start();
  ScrollTrigger.refresh();
  if (location.hash.length > 1) { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { if (el.tagName === 'DETAILS') el.open = true; requestAnimationFrame(() => (lenis ? lenis.scrollTo(el, { immediate: true, force: true }) : el.scrollIntoView())); } }
});
addEventListener('load', () => ScrollTrigger.refresh());
$$('details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
