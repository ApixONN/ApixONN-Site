/* Landing page: ties the scroll to the loom, and everything that isn't shared with other pages.
   The page is complete without this file; the loom is an enhancement. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAr = () => html.dir === 'rtl';
  const HEAD = { en: { wide: ['Woven,', 'not stitched.'], tall: ['Woven,', 'not', 'stitched.'] }, ar: { wide: ['منسوج،', 'لا مُرقَّع.'], tall: ['منسوج،', 'لا مُرقَّع.'] } };
  const MONTHS = [[1.193, 2.096], [1.711, 2.117], [2.478, 2.09], [2.835, 2.092], [3.155, 2.097], [2.968, 2.075], [2.765, 2.003]].map(([a, b]) => ({ a, b }));
  let loom = null;

  /* ---- screens follow the page language ---- */
  const setScreens = () => $$('[data-screen]').forEach((im) => { const s = `assets/screens/${im.dataset.screen}-${isAr() ? 'ar' : 'en'}.webp`; if (im.getAttribute('src') !== s) im.src = s; });
  setScreens();

  /* ---- enlarge a screen ---- */
  const box = $('#lightbox');
  $$('[data-zoom]').forEach((b) => b.addEventListener('click', () => { const im = $('img', b), big = $('img', box); big.src = im ? im.src : `assets/screens/${b.dataset.zoom}-${isAr() ? 'ar' : 'en'}.webp`; big.alt = im ? im.alt : b.textContent; box.showModal(); }));
  if (box) box.addEventListener('click', () => box.close());

  /* ---- swatch book: each cloth is drawn thread by thread ---- */
  const DYE = { m: '#a5121b', k: '#17110e', s: '#e8990c', b: '#e6dfd0', g: '#46592c', c: '#c4613c' };
  const tri = (v, p) => Math.abs((((v % p) + p) % p) - p / 2);
  const CLOTH = [
    (x, y) => { const h = 9 - (Math.floor(x / 7) * 5 % 9); return y % 14 > h && x % 7 < 5 ? 'b' : 'm'; },                    // columns of figures
    (x, y) => (tri(x, 14) + tri(y, 14) < 4 ? 'b' : tri(x, 14) + tri(y, 14) < 7 ? 'm' : 's'),                                  // people, side by side
    (x, y) => { const r = Math.floor(y / 5), a = (r * 9) % 30, w = 14 + (r * 7) % 11; const q = ((x - a) % 44 + 44) % 44; return y % 5 < 3 && q < w ? (r % 3 ? 's' : 'b') : 'g'; }, // a plan
    (x, y) => { const u = Math.floor(y / 8); const q = (x + (u % 2) * 6) % 12; return y % 8 < 7 && q < 11 ? 'c' : 'k'; },         // stacked goods
    (x, y) => (x % 9 > 2 && x % 9 < 7 && y % 11 > 2 && y % 11 < 8 ? ((Math.floor(x / 9) * 7 + Math.floor(y / 11) * 5) % 6 === 0 ? 'k' : 's') : 'b'), // windows
    (x, y) => (tri(x, 24) * 1.1 > y % 18 ? 'k' : (y % 18) - tri(x, 24) * 1.1 < 3 ? 's' : 'm'),                                 // a narrowing funnel
    (x, y) => (Math.abs(tri(x + y, 20) - 5) < 1.6 || Math.abs(tri(x - y, 20) - 5) < 1.6 ? 'b' : 'k'),                          // chains
    (x, y) => { const s = Math.floor((x + Math.floor(y / 6) * 3) / 6) % 4; return y % 6 === 5 ? 'k' : ['b', 'g', 'c', 's'][(s + 4) % 4]; },
  ];
  function drawSwatch(cv, k) {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1), p = 5, w = cv.width = Math.round(r.width * d), h = cv.height = Math.round(r.height * d), c = cv.getContext('2d'), P = p * d;
    c.fillStyle = '#0d0908'; c.fillRect(0, 0, w, h);
    for (let y = 0; y * P < h; y++) for (let x = 0; x * P < w; x++) {
      const px = isAr() ? Math.floor(w / P) - x : x, over = (x + y) % 2, X = x * P, Y = y * P;
      c.fillStyle = DYE[CLOTH[k](px, y)]; c.fillRect(X + (over ? 0 : d * .4), Y + (over ? d * .4 : 0), P - (over ? 0 : d * .8), P - (over ? d * .8 : 0));
      c.fillStyle = `rgba(0,0,0,${over ? .13 + (x * 7 + y * 3) % 5 * .02 : .02 + (x * 5 + y * 11) % 7 * .012})`; c.fillRect(X, Y, P, P);
      c.fillStyle = 'rgba(255,240,220,.16)'; if (over) c.fillRect(X, Y + P * .22, P, d * .8); else c.fillRect(X + P * .25, Y, d * .8, P);
    }
  }
  const drawAll = () => $$('.sw').forEach((s) => drawSwatch($('canvas', s), +s.dataset.swatch));

  /* ---- reveal the pattern cards row by row ---- */
  if ('IntersectionObserver' in window && !reduced) {
    html.classList.add('anim');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $('.card, .sw-cloth', e.target).classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.card, .sw-cloth').forEach((c) => io.observe(c.parentElement));
  }

  /* ---- selvedge: chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove');
  let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  function measure() { const max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; }); }
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; if (wove) wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- the loom ---- */
  const canvas = $('#loom'), scenes = $$('.scene'), nameEls = $$('#names li'), strung = $('#strung');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - innerHeight) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  function placeNames() {
    if (!loom || !strung) return; if (innerWidth <= 820) { nameEls.forEach((li) => { li.style.transform = ''; }); return; } const r = strung.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const z = -1.9; nameEls.forEach((li, k) => { const p = loom.project(-11 + (k + .5) * 22 / 6, .1, z); li.style.transform = `translate(-50%,-50%) translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; });
  }
  function onScroll() {
    const y = scrollY; chapter(y);
    if (!loom) return;
    if (reduced) { const ks = loom.keys; let best = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(best.y - y)) best = k; loom.still(best.y); }
    else { loom.active(inView(y)); loom.seek(y); }
  }
  let rz; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); drawAll(); if (loom) { loom.layout(resolve); if (reduced) onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (loom) loom.layout(resolve); chapter(scrollY); }).observe($('main'));

  const fallback = () => { html.classList.add('flat'); measure(); drawAll(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'); const mem = navigator.deviceMemory || 8;
    const save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || mem < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const [mod] = await Promise.all([import(new URL('assets/loom.js?v=20261223b', document.baseURI)), Promise.race([Promise.all([document.fonts.load('700 40px "Readex Pro"', 'Woven'), document.fonts.load('700 40px "Readex Pro"', 'منسوج')]), new Promise((r) => setTimeout(r, 2500))])]);
      const lite = innerWidth < 800 || matchMedia('(pointer: coarse)').matches;
      loom = mod.createLoom(canvas, { dir: isAr() ? -1 : 1, headline: HEAD[isAr() ? 'ar' : 'en'], months: MONTHS, lite, reduced });
      measure(); loom.layout(resolve); if (scrollY > innerHeight * .3) loom.skipIntro();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); loom.active(false); loom = null; html.classList.remove('live'); fallback(); });
      html.classList.add('live'); window.__loom = loom;
      if (reduced) { onScroll(); setTimeout(onScroll, 600); } else { loom.seek(scrollY, true); loom.start(); onScroll(); }
      (function names() { placeNames(); if (loom) requestAnimationFrame(names); })();
    } catch (e) { fallback(); }
  }
  measure(); drawAll(); chapter(scrollY);
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  /* ---- your name, woven as you type ---- */
  const slug = $('#claimSlug'); let nt;
  if (slug) slug.addEventListener('input', () => { clearTimeout(nt); nt = setTimeout(() => { if (loom) { loom.weaveName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } }, 60); });

  APX.onLang(() => { setScreens(); drawAll(); if (loom) { loom.setLang(isAr() ? -1 : 1, HEAD[isAr() ? 'ar' : 'en']); if (reduced) onScroll(); } relayout(); });
})();
