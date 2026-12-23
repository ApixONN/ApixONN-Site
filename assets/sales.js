/* Clients and sales page: ties the scroll to the falcon's flight, keeps the labels on what they name, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"s.ex": "الأسماء والأرقام في هذه المشاهد للتوضيح.",
"s.h1": "عين الصقر على كل صفقة.",
"s.lead": "الصقر المدرَّب يرى ما لا تراه، ويقترب، ثم يعود إلى يدك. وهكذا يعمل ApixONN مع مبيعاتك، من أول اسم تسمعه إلى الصفقة الموقّعة.",
"s.a1.h": "شيء يتحرك هناك.",
"s.a1.p": "هذا عميل محتمل. سجّل الاسم والشركة والمصدر ومن يتابعه. وإن كان بريده مسجلًا عندك من قبل، نبّهك ApixONN.",
"s.a2.h": "يستحق الزيارة؟",
"s.a2.p": "بخطوة واحدة يصبح العميل المحتمل عميلًا، ومعه جهة اتصال وأول صفقة.",
"s.g.h": "اقرأ الأرض أولًا.",
"s.g.p": "كل ما يخص العميل في مكان واحد: مع من تتحدث، وعلى ماذا تتفاوضان، وما الذي تنفذه له، وما الذي فوترته.",
"s.g1": "جهات الاتصال",
"s.g2": "الصفقات",
"s.g3": "المشاريع",
"s.g4": "الفواتير",
"s.c.h": "اقترب دورة بعد دورة.",
"s.c.p": "كل دورة مرحلة. انقل الصفقة إلى المرحلة التالية فترتفع معها فرصة الفوز، أو حدّد النسبة بنفسك. وتبقى المكالمات والاجتماعات والمهام مع الصفقة.",
"s.t0": "استكشاف",
"s.t1": "تأهيل",
"s.t2": "عرض",
"s.t3": "تفاوض",
"s.d1.h": "اختر لحظتك.",
"s.d1.p": "أنشئ عرض السعر من الصفقة نفسها، فيصبح سعره قيمة الصفقة.",
"s.d2.h": "ثم يتوقف الزمن.",
"s.d2.p": "أنت من يحدد سقف الخصم. ومن تجاوزه لا يُرسَل عرضه حتى يوافق عليه من تثق به.",
"s.d3.h": "سعر جديد؟ نسخة جديدة.",
"s.d3.p": "عدّل العرض فتُعلَّم نسخته القديمة بأنها مستبدلة، ولا يقبل أحد سعرًا خاطئًا.",
"s.d4": "الخصم",
"s.d5": "سقفك",
"s.d6": "تمت الموافقة",
"s.w1.h": "عاد إلى يدك.",
"s.w1.p": "قَبِل العميل، ففزت بالصفقة بالسعر الذي عرضته. وبنقرة واحدة يصبح العرض أمر بيع بالبنود نفسها.",
"s.w2.h": "نظرة قبل التأكيد.",
"s.w2.p": "يراجع ApixONN حد ائتمان العميل ومخزونك. ولتتجاوز أيًّا منهما، عليك أن تكتب السبب.",
"s.f.h": "استراح الصقر، وبدأ العمل.",
"s.f.p": "تتولى المالية الفاتورة. وعند تسجيل توقيع العميل على نطاق العمل، يُنشأ المشروع ويُرسل للموافقة.",
"s.f.fin": "شاهد المالية أثناء العمل",
"s.f.prj": "شاهد المشاريع أثناء العمل",
"s.f1": "المالية",
"s.f2": "المشاريع",
"s.n.h": "وغدًا يحلّق من جديد.",
"s.n.p": "يذكّرك ApixONN بكل متابعة قبل موعدها بقليل. وتحتفظ الصفقة الخاسرة بسببها، فتعرف ما الذي تغيّره في المرة القادمة.",
"s.price": "شاهد الأسعار",
"s.l.h": "ما في جعبة الصقّار.",
"s.l0.h": "العملاء المحتملون",
"s.l0.p": "من أين جاء كل واحد، ومن يتابعه، وكم قد تبلغ قيمته.",
"s.l1.h": "العملاء",
"s.l1.p": "جهات الاتصال والصفقات والمشاريع ونطاقات العمل والفواتير في صفحة واحدة.",
"s.l2.h": "الصفقات",
"s.l2.p": "اسحب كل صفقة من مرحلة إلى أخرى. واعرف كم صفقة تفوز بها، ولماذا تخسر الباقي.",
"s.l3.h": "المتابعات",
"s.l3.p": "مكالمات ورسائل واجتماعات ومهام وملاحظات على كل عميل محتمل وكل صفقة، مع قائمة بمهامك أنت.",
"s.l4.h": "عروض الأسعار",
"s.l4.p": "نسخ، وتاريخ انتهاء، وسقف للخصم. ويصلك تنبيه إن كان سعر البند أقل من تكلفته.",
"s.l5.h": "أوامر البيع",
"s.l5.p": "تُنشأ من العرض المقبول، مع مراجعة الائتمان والمخزون قبل التأكيد.",
"s.l6.h": "نطاقات العمل",
"s.l6.p": "الكبيرة منها تحتاج إلى موافقة داخل شركتك قبل أن تذهب إلى العميل.",
"s.l7.h": "الحملات",
"s.l7.p": "كم كلّفت كل حملة، وكم عميلًا محتملًا جلبت، وأي صفقات ربحت.",
"s.l8.h": "تقارير المبيعات",
"s.l8.p": "المبيعات حسب العميل والصنف والفئة، وهامش الربح على ما تبيعه من المخزون.",
"s.q.h": "قبل أن تطلقه.",
"s.q.0": "أي باقة أحتاج؟",
"s.a.0": "باقة Professional أو أي باقة فوقها. وإن كنت تبيع من المخزون أيضًا فاختر Business. وتشمل التجربة المجانية كل الوحدات لمدة ١٤ يومًا.",
"s.q.1": "هل يرسل ApixONN عرض السعر إلى عميلي بالبريد؟",
"s.a.1": "ليس بعد. اطبعه أو احفظه بصيغة PDF، وأرسله بنفسك، ثم علّمه بأنه أُرسل.",
"s.q.2": "من يوافق على الخصم الكبير؟",
"s.a.2": "من تمنحه هذه الصلاحية. وأنت من يحدد السقف. وإن تركته صفرًا فلن يحتاج أي خصم إلى موافقة.",
"s.q.3": "ماذا لو لم يكن للعميل حد ائتمان؟",
"s.a.3": "عندها لا يراجعه ApixONN. وأنت من يقرر لأي عميل تضع حدًّا.",
"s.cl.h": "انقش اسمك على الحلقة.",
"s.nav.home": "الرئيسية",
"s.nav.l": "ما تشمله",
"s.ch0": "الصقر",
"s.ch1": "عملاء محتملون",
"s.ch2": "العميل",
"s.ch3": "الصفقة",
"s.ch4": "عرض السعر",
"s.ch5": "البيع",
"s.ch6": "ما بعد البيع",
"s.ch7": "المتابعة",
"s.ch8": "ما تشمله",
"s.ch9": "أسئلة",
"s.ch10": "اسمك",
"s.skip": "انتقل إلى ما تشمله"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels open like a wing: feather by feather, longest first, and fold away the same way ---- */
  let pins = [], tags = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    const holds = $$('.hold').map((h) => h.parentElement).map((sec) => ({ sec, t: top(sec), span: Math.max(1, sec.offsetHeight - vh) })), seq = (el) => { const [a, b] = (el.dataset.seq || ',').split(','); return [a ? +a : -9, b ? +b : null]; };
    pins = holds.map(({ sec, t, span }) => ({ t, span, w: .16 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = seq(el); return { el, a, b: b ?? 1 - .30 * vh / span, q: -1}; }) }));
    tags = holds.flatMap(({ sec, t, span }) => $$('[data-pin]', sec).map((el) => { const [a, b] = seq(el); return { el, name: el.dataset.pin, t, span, a, b: b ?? 1 }; }));
  }
  const DROP = [0, 3, 8, 14, 21, 29, 38], N = DROP.length;
  function spread(el, i) {
    const pts = [], x = (p, o) => `calc(${isAr() ? 100 - p : p}% ${isAr() ? '+' : '-'} ${o}px)`;
    for (let k = 0; k < N; k++) { const q = unit(i * 1.9 - k * .15), p = 100 * (1 - Math.pow(1 - q, 3)), y0 = k / N * 100, h = 100 / N; if (p <= 0) { pts.push(`${x(-4, 0)} ${y0}%`, `${x(-4, 0)} ${y0 + h}%`); continue; } pts.push(`${x(p, DROP[k] + 20)} ${y0}%`, `${x(p, DROP[k] + 5)} ${y0 + h * .45}%`, `${x(p, DROP[k])} ${y0 + h * .82}%`, `${x(p, DROP[k] + 9)} ${y0 + h}%`); }
    el.style.clipPath = `polygon(${x(0, 0)} 0%,${pts.join(',')},${x(0, 0)} 100%)`;
  }
  function wall(y) {
    if (html.classList.contains('flat')) return;
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      const w = p.w; let i = Math.min(unit((f - e.a) / w), unit((e.b - f) / w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i; if (e.el.classList.contains('intro')) html.style.setProperty('--veil', i);
      if (i >= 1) e.el.style.clipPath = ''; else if (i <= 0) e.el.style.clipPath = 'inset(100% 0 0 0)'; else spread(e.el, i);
    } }
    if (!film) return;
    for (const g of tags) {
      const f = (y - g.t) / g.span, on = f > g.a && f < g.b; if (on !== g.on) { g.on = on; g.el.classList.toggle('on', on); } if (!on) continue; const q = film.pin(g.name); if (!g.box) { const s = g.el.firstElementChild, a = g.el.getBoundingClientRect(); s.style.translate = ''; const b = s.getBoundingClientRect(); g.box = [b.left - a.left, b.right - a.left]; }
      const lo = q.x + g.box[0], hi = q.x + g.box[1], W = html.clientWidth, sh = lo < 14 ? 14 - lo : hi > W - 14 ? W - 14 - hi : 0; g.el.firstElementChild.style.translate = `${sh.toFixed(1)}px 0`; g.el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
    }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  /* with reduced motion the film holds still on one good frame for each label */
  const STILL = [['hero', .1], ['hero', .85], ['lead', .36], ['lead', .64], ['ground', .7], ['circle', .45], ['circle', .85], ['dive', .16], ['dive', .56], ['dive', .69], ['dive', .92], ['glove', .58], ['glove', .9], ['hand', .6], ['again', .85], ['claim', .8]];
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = STILL.map(([a, b]) => resolve(a, b)); let b = ks[0]; for (const k of ks) if (Math.abs(k - y) < Math.abs(b - y)) b = k; film.still(b); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); wall(film && !reduced ? film.pos : scrollY); }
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
      const mod = await import(new URL('assets/falcon.js?v=20261227a', document.baseURI)); await Promise.race([document.fonts.load('600 40px "Handjet"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createFalcon(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
      measure(); film.layout(resolve); await film.warm();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); film.active(false); film = null; html.classList.remove('live'); fallback(); });
      film.seek(scrollY, true); html.classList.add('live'); window.__loom = film; if (!reduced) film.start(); onScroll();
    } catch (e) { console.warn('3D unavailable', e); film = null; fallback(); }
  }
  measure(); chapter(scrollY); loop();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  const slug = $('#claimSlug'); slug.addEventListener('input', () => { if (film) { film.writeName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } });
  APX.onLang(() => { if (film) film.setDir(isAr() ? -1 : 1); pins.forEach((p) => p.els.forEach((e) => { e.q = -1; })); relayout(); });
})();
