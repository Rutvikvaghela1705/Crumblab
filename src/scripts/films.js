// Film slices (hover, focus, tap), the player dialog, and lazy preview loops.
const fine = matchMedia('(hover: hover) and (pointer: fine)');

const start = (v, reduced) => { if (reduced) return; if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); };
const stop = (v) => v.pause();

export function initFilms({ reduced, lenis }) {
  const list = document.querySelector('[data-films]');
  if (list) {
    const items = [...list.children], vids = items.map((i) => i.querySelector('video'));
    let current = -1, seen = false;
    const activate = (n) => {
      if (n === current) return;
      current = n;
      items.forEach((it, i) => { it.classList.toggle('is-open', i === n); if (i === n && seen) start(vids[i], reduced); else stop(vids[i]); });
    };
    items.forEach((it, i) => {
      it.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && fine.matches) activate(i); });
      it.addEventListener('focusin', () => activate(i));
    });
    activate(1);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(vids[current], reduced); else vids.forEach(stop); }, { threshold: 0.15 }).observe(list);
    // Small screens: the list is a swipe carousel, the centred film plays.
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && getComputedStyle(list).overflowX === 'auto') activate(items.indexOf(e.target)); }, { root: list, threshold: 0.7 });
    items.forEach((it) => io.observe(it));
  }

  const inview = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start(e.target, reduced) : stop(e.target))), { threshold: 0.35 });
  document.querySelectorAll('[data-inview]').forEach((v) => inview.observe(v));
  document.querySelectorAll('[data-ambient]').forEach((v) => { if (reduced) { v.removeAttribute('autoplay'); v.pause(); } else inview.observe(v); });

  const dlg = document.querySelector('[data-player]');
  if (!dlg) return;
  const films = JSON.parse(document.getElementById('films').textContent);
  const $ = (s) => dlg.querySelector(`[data-player-${s}]`), video = $('video');
  let at = 0;
  const load = (f) => {
    dlg.classList.toggle('is-wide', !!f.wide);
    video.poster = f.poster || `assets/img/posters/${f.id}.webp`; video.src = `assets/media/${f.id}.mp4`;
    $('type').textContent = f.type; $('client').textContent = f.client; $('text').textContent = `${f.title && f.title !== f.client ? `${f.title}. ` : ''}${f.text}`;
    dlg.querySelector('.player__nav').hidden = !!f.wide;
    video.play().catch(() => {});
  };
  const open = (f) => { document.querySelectorAll('video').forEach((v) => v !== video && v.pause()); dlg.showModal(); lenis?.stop(); load(f); };
  const go = (n) => { at = (n + films.length) % films.length; load(films[at]); };
  document.addEventListener('click', (e) => {
    const slice = e.target.closest('.film'), btn = e.target.closest('[data-open-film]');
    if (slice) { at = +slice.dataset.film; open(films[at]); }
    else if (btn) { at = +btn.dataset.openFilm; open(films[at]); }
    else if (e.target.closest('[data-reel]')) open({ id: 'showreel', poster: 'assets/img/posters/showreel.jpg', wide: true, client: 'Showreel', type: 'CrumbLab', title: '', text: 'A quick taste of the films, people and products we’ve had in front of the camera.' });
  });
  $('prev').addEventListener('click', () => go(at - 1));
  $('next').addEventListener('click', () => go(at + 1));
  $('close').addEventListener('click', () => dlg.close());
  $('contact').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); lenis?.start(); });
}
