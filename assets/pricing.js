/* Pricing page: ties the scroll to the falaj film, does the price sums, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"x.cyc": "فترة الدفع",
"x.h1": "ادفع بعدد النخل.",
"x.lead": "في عُمان، ينقل الفلج ماء عين واحدة إلى بساتين القرية كلها. وهكذا نسعّر ApixONN: نظام واحد، وتدفع بعدد من يستخدمه. كل نخلة بشخص.",
"x.go": "انتقل إلى الأسعار مباشرة",
"x.pl": "الباقات",
"x.s.0": "الأفراد والإجازات والحضور",
"x.s.1": "سجلات الدوام والموافقات",
"x.s.2": "فواتير ومصروفات أساسية",
"x.s.h": "بستان صغير.",
"x.mo": "شهريًا",
"x.s.r": "تشمل <bdi dir=\"ltr\" data-p=\"starter.seats\">5</bdi> مستخدمين، ثم <bdi dir=\"ltr\" data-p=\"starter.seat\">$15</bdi> لكل شخص إضافي.",
"x.p.0": "كل ما في Starter",
"x.p.1": "المشاريع، ومن المتفرغ للعمل عليها",
"x.p.2": "مالية كاملة: الفواتير والدفتر والموازنات",
"x.p.3": "عروض الأسعار وأوامر البيع",
"x.p.h": "صفّان من النخل.",
"x.p.r": "تشمل <bdi dir=\"ltr\" data-p=\"professional.seats\">10</bdi> مستخدمين، ثم <bdi dir=\"ltr\" data-p=\"professional.seat\">$18</bdi> لكل شخص إضافي.",
"x.b.0": "كل ما في Professional",
"x.b.1": "رواتب تراعي الأنظمة المحلية",
"x.b.2": "المخزون والمشتريات",
"x.b.h": "المزرعة كلها.",
"x.b.r": "تشمل <bdi dir=\"ltr\" data-p=\"business.seats\">25</bdi> مستخدمًا، ثم <bdi dir=\"ltr\" data-p=\"business.seat\">$15</bdi> لكل شخص إضافي.",
"x.e.h": "الوادي كله.",
"x.e.p": "لنتحدث",
"x.e.r": "سعر للأعداد الكبيرة، ولكل شركاتك مهما كثرت.",
"x.e.0": "كل ما في Business",
"x.e.1": "على خوادمك أو في سحابة خاصة",
"x.sh.h": "والظل مجاني.",
"x.sh.p": "معظم فريقك يحتاج بوابة الموظف فقط: يطلب إجازة، ويفتح قسيمة راتبه، ويسجّل دوامه. هؤلاء لا يُحسبون من النخل، فلا تدفع عنهم.",
"x.me.h": "ازرع بستانك.",
"x.me.pl": "الباقة",
"x.me.n": "من يستخدم النظام الرئيسي",
"x.m": "شهري",
"x.y": "سنوي",
"x.su.h": "ادفع سنويًا، ووفّر الخُمس.",
"x.su.p": "كان مزارعو الأفلاج يقيسون حصة كل بستان من الماء بعمود وظلّه. وحسابنا أبسط: اختر الدفع السنوي، ويبقى لك حجر من كل خمسة.",
"x.t.0": "السعر شهريًا",
"x.t.ask": "اسألنا",
"x.t.1": "المستخدمون المشمولون",
"x.t.2": "كل شخص إضافي",
"x.t.co": "الشركات",
"x.t.up3": "حتى <bdi dir=\"ltr\" data-p=\"professional.companies\">3</bdi>",
"x.t.up5": "حتى <bdi dir=\"ltr\" data-p=\"business.companies\">5</bdi>",
"x.t.nolim": "بلا حد",
"x.t.yes": "مشمول",
"x.t.no": "غير مشمول",
"x.f.0": "الأفراد والإجازات والحضور",
"x.f.1": "سجلات الدوام والموافقات",
"x.f.2": "بوابة الموظف",
"x.f.3": "الفواتير والمصروفات",
"x.t.basic": "أساسية",
"x.f.4": "المشاريع وتخطيط الموارد",
"x.f.5": "مالية كاملة: الدفتر والفواتير والموازنات",
"x.f.6": "موافقات متعددة المستويات",
"x.f.7": "رواتب تراعي الأنظمة المحلية",
"x.f.8": "المخزون والمشتريات",
"x.f.9": "أدوار متقدمة وسياسات بيانات",
"x.f.10": "خوادمك أو سحابة خاصة",
"x.t.h": "كل الأسعار في صفحة واحدة.",
"x.t.pick": "اعرض باقة",
"x.t.cap": "سعر كل باقة وما تشمله",
"x.t.n": "الأسعار بالدولار الأمريكي. وتشمل التجربة كل الوحدات، في أي باقة.",
"x.t.cmp": "شاهد كيف تسعّر خمسة أنظمة أخرى",
"x.q.h": "قبل أن تزرع.",
"x.q.0": "من يُحسب شخصًا؟",
"x.a.0": "كل من يدخل إلى النظام الرئيسي. أما من يستخدم بوابة الموظف فقط فلا يُحسب.",
"x.q.1": "ماذا لو انضم شخص في منتصف الشهر؟",
"x.a.1": "تدفع عن الأيام المتبقية فقط، لا عن الشهر كله.",
"x.q.2": "وإن غادر أحدهم؟",
"x.a.2": "خفّض عدد الأشخاص من إعدادات الفوترة، فتقل فاتورتك التالية.",
"x.q.3": "هل توجد رسوم للمنصة؟",
"x.a.3": "لا. السعر هو الباقة ومعها الأشخاص الإضافيون.",
"x.q.4": "ماذا يحدث بعد انتهاء ١٤ يومًا؟",
"x.a.4": "اختر باقة لتواصل العمل. وإن لم تختر، تصبح مساحة العمل للقراءة فقط. ولا يُحذف شيء.",
"x.cl.h": "احفر فلجك.",
"x.nav.home": "الرئيسية",
"x.nav.t": "كل الأسعار",
"x.nav.c": "المقارنة",
"x.ch0": "العين",
"x.ch1": "البساتين",
"x.ch2": "الظل",
"x.ch3": "ازرع بستانك",
"x.ch4": "الساعة الشمسية",
"x.ch5": "كل الأسعار",
"x.ch6": "أسئلة",
"x.ch7": "فلجك"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- prices: monthly, refreshed from the live plans; yearly is a fifth less ---- */
  const PLAN = { starter: { name: 'Starter', base: 99, seats: 5, seat: 15, companies: 1 }, professional: { name: 'Professional', base: 349, seats: 10, seat: 18, companies: 3 }, business: { name: 'Business', base: 699, seats: 25, seat: 15, companies: 5 } };
  const ORDER = Object.keys(PLAN); let cyc = 'm';
  const cut = (v, c = cyc) => Math.round(c === 'y' ? v * .8 : v), money = (v) => '$' + Math.round(v).toLocaleString('en-US'), iso = (s) => `<bdi dir="ltr">${s}</bdi>`;
  const total = (p, n) => cut(p.base) + Math.max(0, n - p.seats) * cut(p.seat);
  const people = $('#people');
  /* Arabic counts change the noun: 1, 2, 3-10, 11-99 */
  const persons = (n) => { const r = n % 100; return r >= 3 && r <= 10 ? `${n} أشخاص` : r >= 11 ? `${n} شخصًا` : `${n} شخص`; };
  const extra = (n) => { const r = n % 100; return n === 1 ? 'شخص إضافي واحد' : n === 2 ? 'شخصان إضافيان' : r >= 3 && r <= 10 ? `${n} أشخاص إضافيين` : r >= 11 ? `${n} شخصًا إضافيًا` : `${n} شخص إضافي`; };
  function reckon() {
    const ar = isAr(), n = +people.value, code = $('input[name=plan]:checked').value, p = PLAN[code], sum = total(p, n), more = Math.max(0, n - p.seats);
    $$('[data-p]').forEach((e) => { const [c, k] = e.dataset.p.split('.'), v = PLAN[c][k], s = k === 'base' || k === 'seat' ? money(cut(v)) : String(v); if (e.textContent !== s) e.textContent = s; });
    $$('[data-cyc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cyc === cyc)));
    $('#peopleOut').textContent = n; people.style.setProperty('--f', `${(n - 1) / 149 * 100}%`); $('#total').textContent = money(sum); $('#go').href = `start.html?plan=${code}`;
    $('#sum').innerHTML = more ? (ar ? `${iso(money(cut(p.base)))} تشمل ${persons(p.seats)}، ومعها <b class="ex">${extra(more)}</b> بسعر ${iso(money(cut(p.seat)))} للشخص.` : `${money(cut(p.base))} covers ${p.seats}, plus <b class="ex">${more} more</b> at ${money(cut(p.seat))}.`) : (ar ? `الباقة تشمل حتى ${persons(p.seats)}، ولا شيء تدفعه فوقها.` : `The plan covers up to ${p.seats}, so there’s nothing to add.`);
    /* a bigger plan that costs the same or less at this size: say so */
    const up = ORDER.slice(ORDER.indexOf(code) + 1).map((c) => PLAN[c]).find((q) => total(q, n) <= sum), tip = $('#tip'), d = up ? sum - total(up, n) : 0; tip.hidden = !(up || n === 150);
    if (up) tip.innerHTML = ar ? `باقة ${iso(up.name)} أوسع، و${d ? `أقل بـ ${iso(money(d))}` : 'بالسعر نفسه'} لهذا العدد. خذها.` : `${up.name} does more and costs ${d ? `${money(d)} less` : 'the same'} at this size. Take that one.`; else if (n === 150) tip.textContent = ar ? 'أكثر من ١٥٠؟ تحدث إلينا عن سعر للأعداد الكبيرة.' : 'More than 150? Ask us for a price for large numbers.';
    const b = PLAN.business; $('#yr').innerHTML = ar ? `تنخفض باقة ${iso('Business')} من ${iso(money(b.base))} إلى ${iso(money(cut(b.base, 'y')))} شهريًا.` : `Business goes from ${money(b.base)} to ${money(cut(b.base, 'y'))} a month.`;
    if (film) { film.load(n, p.seats); if (reduced) onScroll(); }
  }
  people.addEventListener('input', reckon); $$('input[name=plan]').forEach((r) => r.addEventListener('change', reckon));
  $$('[data-cyc]').forEach((b) => b.addEventListener('click', () => { cyc = b.dataset.cyc; if (film) film.setFifth(cyc === 'y' ? 1 : null); reckon(); }));
  fetch(`${APX.api}/public/plans`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((b) => {
    ((b && b.data) || []).forEach((q) => { const p = PLAN[q.code]; if (!p || !(q.base_price > 0)) return; p.base = +q.base_price; if (q.base_seats) p.seats = +q.base_seats; if (q.seat_price != null) p.seat = +q.seat_price; if (q.max_companies) p.companies = +q.max_companies; }); reckon();
  }).catch(() => { /* keep the printed prices */ });

  /* ---- table: on narrow screens, one plan at a time ---- */
  $$('input[name=col]').forEach((r) => r.addEventListener('change', () => { $('#cmp').dataset.show = r.value; }));

  /* ---- chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels fill and drain like a pool: a waterline rises over them, then falls ---- */
  let pins = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    pins = $$('.hold').map((h) => h.parentElement).map((sec) => { const span = Math.max(1, sec.offsetHeight - vh); return { t: top(sec), span, w: .16 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, a: a ? +a : -9, b: b ? +b : 1 - .30 * vh / span, q: -1 }; }) }; });
  }
  function tide(y) {
    if (html.classList.contains('flat')) return;
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      let i = Math.min(unit((f - e.a) / p.w), unit((e.b - f) / p.w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i;
      if (i >= 1) { e.el.style.clipPath = 'none'; continue; } if (i <= 0) { e.el.style.clipPath = 'inset(100% 0 0 0)'; continue; }
      const l = 108 - i * i * (3 - 2 * i) * 118, s = []; for (let k = 0; k <= 16; k++) s.push(`${(k / 16 * 100).toFixed(1)}% ${(l + Math.sin(k * .9 + i * 9) * 2.6 * Math.sin(Math.PI * i)).toFixed(2)}%`); e.el.style.clipPath = `polygon(${s.join(',')},100% 101%,0 101%)`;
    } }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = film.keys.filter((k) => !(k.at[0] === 'hero' && k.at[1] === 1)); let b = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(b.y - y)) b = k; film.still(b.y); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); tide(film && !reduced ? film.pos : scrollY); }
  let rz, lw = innerWidth, lh = innerHeight; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (film) { film.layout(resolve); onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (film) film.layout(resolve); chapter(scrollY); }).observe($('main'));
  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = ''; }); measure(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'), save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || (navigator.deviceMemory || 8) < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const mod = await import(new URL('assets/falaj.js?v=20261224b', document.baseURI)); await Promise.race([document.fonts.load('600 40px "Handjet"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createFalaj(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
      measure(); film.layout(resolve); reckon(); await film.warm();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); film.active(false); film = null; html.classList.remove('live'); fallback(); });
      film.seek(scrollY, true); html.classList.add('live'); window.__loom = film; if (!reduced) film.start(); onScroll();
    } catch (e) { console.warn('3D unavailable', e); film = null; fallback(); }
  }
  measure(); chapter(scrollY); reckon(); loop();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  const slug = $('#claimSlug'); slug.addEventListener('input', () => { if (film) { film.writeName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } });
  APX.onLang(() => { reckon(); if (film) film.setDir(isAr() ? -1 : 1); pins.forEach((p) => p.els.forEach((e) => { e.q = -1; })); relayout(); });
})();
