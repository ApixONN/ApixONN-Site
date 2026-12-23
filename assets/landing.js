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
  /* which departments each of the four events touches: people, approvals, projects, sales, payroll, finance */
  const EVENTS = [[0, 1, 2, 3, 4, 5], [0, 1, 4], [1, 5], [2, 3, 5]];
  let loom = null;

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

  /* ---- reveal the swatches row by row ---- */
  if ('IntersectionObserver' in window && !reduced) {
    html.classList.add('anim');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $('.sw-cloth', e.target).classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.sw-cloth').forEach((c) => io.observe(c.parentElement));
  }

  /* ---- selvedge: chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove');
  let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  function measure() { findPins(); const max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; }); }
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; if (wove) wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- the loom ---- */
  const canvas = $('#loom'), scenes = $$('.scene'), nameEls = $$('#names li'), strung = $('#strung');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  const pinH = () => { const h = $('#hero .hold'); return h.offsetHeight || innerHeight; };
  const plates = (list, r, z) => { if (r.bottom < 0 || r.top > innerHeight) return; list.forEach((li, k) => { const q = loom.project(-11 + (k + .5) * 22 / 6, .1, z); li.style.transform = `translate(-50%,-50%) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; }); };

  /* ---- labels stay where they are: sewn in as a scene settles, unpicked before it goes ---- */
  let pins = [];
  /* how much scroll to leave clear at a join: more where one set is woven over another */
  const gap = (sec) => (!sec || !sec.classList.contains('over') ? null : /^(loose|strung|st\d)$/.test(sec.id) ? .06 : .34);
  function findPins() {
    const vh = pinH(), secs = $$('.hold').map((h) => h.parentElement);
    pins = secs.map((sec, i) => {
      const t = top(sec), span = Math.max(1, sec.offsetHeight - vh), w = .16 * vh / span, a0 = gap(sec) == null ? -9 : gap(sec) * vh / span, b0 = gap(secs[i + 1]) == null ? 9 : 1 - gap(secs[i + 1]) * vh / span;
      return { sec, t, span, w, els: $$('[data-fx]', sec.querySelector('.hold')).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, fx: el.dataset.fx, a: a ? +a : a0, b: b ? +b : b0, q: -1 }; }) };
    });
  }
  const unit = (v) => Math.max(0, Math.min(1, v));
  function sew(yy) {
    if (html.classList.contains('flat')) return;
    const ar = isAr();
    for (const p of pins) {
      const own = p.sec === worlds; if (own && worlds.classList.contains('still')) continue;
      const y = own ? wpos : yy, f = (y - p.t) / p.span;
      for (const e of p.els) {
        let i = unit((f - e.a) / p.w), o = unit((e.b - f) / p.w); if (reduced) { i = i > 0 ? 1 : 0; o = o > 0 ? 1 : 0; }
        const key = i < 1 ? i : 2 - o; if (key === e.q) continue; e.q = key;
        const hid = i <= 0 || o <= 0, L = i < 1 ? (1 - i) * 100 : 0, R = o < 1 ? (1 - o) * 100 : 0;
        e.el.style.pointerEvents = hid ? 'none' : '';
        if (i >= 1 && o >= 1) e.el.style.clipPath = 'none';
        else if (e.fx === 'weft') e.el.style.clipPath = ar ? `inset(0 ${R}% 0 ${L}%)` : `inset(0 ${L}% 0 ${R}%)`;
        else e.el.style.clipPath = `inset(${R}% 0 ${L}% 0)`;
      }
    }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && (e.q < 1 || e.q > 1)) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- six tapestries: each part of the system woven into the next ----
     lengths in screens: a bare warp, the first picture woven, then a stay and a weave for each */
  const worlds = $('#worlds'), tcv = $('#tapestry'), wtabs = $$('.w-tabs a'), W0 = .3, WV = .5, STAY = .6, SLOT = STAY + WV, FIRST = W0 + WV;
  let tap = null, wpos = scrollY, wlast = 0, wtall = null, wcur = -2, wbusy = false, wturn = 0;
  const wsrc = () => { const tall = innerWidth / innerHeight < .8, ar = isAr(); wtall = tall; return ['fin', 'ppl', 'prj', 'stk', 'prp', 'sal'].map((n, i) => { const own = !i && ar && !tall; return { src: new URL(`assets/worlds/${n}${own ? '-ar' : ''}-${tall ? 't' : 'w'}`, document.baseURI).href, flip: !tall && !own && ar !== (n === 'stk') }; }); };
  async function weaveWorlds() {
    if (tap || wbusy || html.classList.contains('flat')) return; wbusy = true;
    try {
      const mod = await import(new URL('assets/worlds.js?v=20261227a', document.baseURI));
      tap = mod.createTapestry(tcv, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, still: reduced }); tap.set(wsrc()); tap.size(); tap.need(0); tap.need(1); window.__tap = tap;
      tcv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); tap = null; stillWorlds(); });
    } catch (e) { stillWorlds(); }
  }
  function stillWorlds() { worlds.classList.add('still'); $$('[data-fx]', worlds).forEach((e) => { e.style.clipPath = e.style.pointerEvents = ''; }); measure(); if (loom) loom.layout(resolve); }
  function worldsFrame(now) {
    const dt = Math.min(.05, (now - wlast) / 1000 || 0), vh = pinH(), t0 = top(worlds); wlast = now;
    wpos = reduced || Math.abs(scrollY - wpos) > vh * 7 ? scrollY : wpos + (scrollY - wpos) * (1 - Math.exp(-dt * 10));
    const near = scrollY > t0 - vh * 2.2 && scrollY < t0 + worlds.offsetHeight + vh; if (near && !tap) weaveWorlds();
    if (!tap) return; const seen = scrollY > t0 - vh && scrollY < t0 + worlds.offsetHeight; if (!seen) { if (wturn) { tap.rest(); wturn = 0; } return; } wturn = 1;
    const u = (wpos - t0) / vh; let k = u < FIRST ? 0 : Math.min(5, Math.floor((u - FIRST - STAY) / SLOT) + 1); k = Math.max(0, k);
    const start = k ? FIRST + STAY + (k - 1) * SLOT : W0; let t = unit((u - start) / WV); if (reduced) t = t > .5 ? 1 : 0;
    const stay = (j) => unit((u - (FIRST + j * SLOT - WV)) / (STAY + 2 * WV)); tap.draw(k, t, reduced ? 0 : stay(k - 1), reduced ? 0 : stay(k), dt);
    const c = t > .5 ? k : k - 1; if (c !== wcur) { wcur = c; wtabs.forEach((a, i) => (i === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
  }
  wtabs.forEach((a, i) => a.addEventListener('click', (e) => { if (html.classList.contains('flat') || worlds.classList.contains('still')) return; e.preventDefault(); scrollTo({ top: top(worlds) + (FIRST + i * SLOT + STAY * .5) * pinH() }); }));

  /* ---- the ticket that rides with the hour, and who feels each event ---- */
  const tick = $('#tick'), tickets = $$('#tick span'), weaveNames = $$('#names2 li'), stops = [1, 2, 3, 4, 5, 6].map((k) => $('#st' + k));
  let tk = -2, ev = -2;
  function story(y) {
    const vh = pinH(); let k = -1; stops.forEach((s, i) => { if (y > top(s) + vh * .04) k = i; });
    const end = top(stops[5]) + stops[5].offsetHeight - vh; if (y > end - vh * .36 || y < top(stops[0]) - vh * .35) k = -1;
    if (k !== tk) { tk = k; tick.classList.toggle('on', k >= 0); if (k >= 0) tickets.forEach((s, i) => s.classList.toggle('on', i === k)); }
    if (k >= 0 && loom && loom.state) { const s = loom.state, q = loom.project(s.sx - .1, s.sy + .34, s.sz); const m = tick.offsetWidth / 2 + 12; tick.style.transform = `translate(-50%,-100%) translate(${Math.max(m, Math.min(innerWidth - m, q.x)).toFixed(1)}px,${Math.max(110, q.y).toFixed(1)}px)`; }
    const w = $('#weave'), f = (y - top(w)) / Math.max(1, w.offsetHeight - vh); const e = f < .02 ? -1 : f < .27 ? 0 : f < .5 ? 1 : f < .73 ? 2 : 3;
    if (e !== ev) { ev = e; weaveNames.forEach((li, i) => li.classList.toggle('off', e >= 0 && !EVENTS[e].includes(i))); }
  }
  function tickFrame(now) {
    requestAnimationFrame(tickFrame); if (!html.classList.contains('flat')) worldsFrame(now || 0); const y = loom && !reduced ? loom.pos : scrollY; sew(y); if (html.classList.contains('flat')) return; story(y);
    if (loom && innerWidth > 820) { plates(nameEls, strung.getBoundingClientRect(), -1.9); plates(weaveNames, $('#weave').getBoundingClientRect(), ((loom.state || {}).fell || 0) - .9); }
    else if (innerWidth <= 820) [...nameEls, ...weaveNames].forEach((li) => { if (li.style.transform) li.style.transform = ''; });
  }
  function onScroll() {
    const y = scrollY; chapter(y);
    if (!loom) return;
    if (reduced) { const ks = loom.keys.filter((k) => k.at[1] >= 0 && k.at[1] <= 1); let best = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(best.y - y)) best = k; loom.still(best.y); }
    else { loom.active(inView(y)); loom.seek(y); }
  }
  let rz; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); drawAll(); if (tap) { if ((innerWidth / innerHeight < .8) !== wtall) tap.set(wsrc()); tap.size(); } if (loom) { loom.layout(resolve); if (reduced) onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (loom) loom.layout(resolve); chapter(scrollY); }).observe($('main'));

  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = e.style.pointerEvents = ''; }); measure(); drawAll(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'); const mem = navigator.deviceMemory || 8;
    const save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || mem < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const [mod] = await Promise.all([import(new URL('assets/loom.js?v=20261223d', document.baseURI)), Promise.race([Promise.all([document.fonts.load('700 40px "Readex Pro"', 'Woven'), document.fonts.load('700 40px "Readex Pro"', 'منسوج')]), new Promise((r) => setTimeout(r, 2500))])]);
      const lite = innerWidth < 800 || matchMedia('(pointer: coarse)').matches;
      loom = mod.createLoom(canvas, { dir: isAr() ? -1 : 1, headline: HEAD[isAr() ? 'ar' : 'en'], months: MONTHS, events: EVENTS, lite, reduced });
      measure(); loom.layout(resolve); if (scrollY > innerHeight * .3) loom.skipIntro();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); loom.active(false); loom = null; html.classList.remove('live'); fallback(); });
      html.classList.add('live'); window.__loom = loom;
      if (reduced) { onScroll(); setTimeout(onScroll, 600); } else { loom.seek(scrollY, true); loom.start(); onScroll(); }
    } catch (e) { fallback(); }
  }
  measure(); drawAll(); chapter(scrollY); tickFrame();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  /* ---- your name, woven as you type ---- */
  const slug = $('#claimSlug'); let nt;
  if (slug) slug.addEventListener('input', () => { clearTimeout(nt); nt = setTimeout(() => { if (loom) { loom.weaveName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } }, 60); });

  APX.onLang(() => { drawAll(); if (tap) { tap.setDir(isAr() ? -1 : 1); tap.set(wsrc()); } if (loom) { loom.setLang(isAr() ? -1 : 1, HEAD[isAr() ? 'ar' : 'en']); if (reduced) onScroll(); } relayout(); });
})();
