/* Projects page: ties the scroll to the wind-tower film, keeps the labels on their stones, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"j.ex": "الأسماء والأرقام في هذه المشاهد للتوضيح.",
"j.h1": "ابنِه كما يبنى البرجيل.",
"j.lead": "البرجيل برج الرياح في الخليج. لا يبرّد البيت إلا بعد أن يستقر كل حجر تحته. وكذلك المشاريع: الربح في القمة. ويريك ApixONN كل خطوة في الطريق إليها.",
"j.p1.h": "فكّكه أولًا.",
"j.p1.p": "قسّم المشروع إلى مراحل ومهام ومهام فرعية. ولكل مهمة مسؤول وتواريخ.",
"j.p2.h": "والآن صار خطة.",
"j.p2.p": "لكل مرحلة مكانها من الزمن. اربط المهام التي تنتظر غيرها، وضع مَعلمًا حيث يهم.",
"j.ph0": "الأساسات",
"j.ph1": "الجدران",
"j.ph2": "البدن",
"j.ph3": "طابق الريح",
"j.ph4": "التاج",
"j.c.h": "من يده فارغة؟",
"j.c.p": "اعرف من المتفرغ، ومن امتلأ وقته، ومن بلا مشروع. وإن حجزت شخصًا فوق ١٠٠٪ أوقفك ApixONN، ولا يمر الحجز إلا بسبب وموافقة.",
"j.w0": "سارة",
"j.w1": "عمر",
"j.w2": "لينا",
"j.w3": "يوسف",
"j.w4": "مايا",
"j.h.h": "كل ساعة حجر.",
"j.h.p": "يملأ فريقك سجل دوام أسبوعيًا في بوابة الموظف. ينتظر الحجر موافقة المدير، ثم يوضع في مكانه. وتدخل الساعة في تكلفة المشروع من تلقاء نفسها.",
"j.b.h": "الحبل هو الموازنة.",
"j.b.p": "اعرف ما صرفته، وما طلبته، وما بقي لك. ويصلك تنبيه عند ٧٥٪ و٩٠٪ و١٠٠٪، وما زال في الوقت متسع.",
"j.b1": "الموازنة",
"j.b2": "المطلوب",
"j.b3": "المصروف",
"j.i1.h": "كل طابق يدفع.",
"j.i1.p": "سعر ثابت؟ اربط دفعة بمَعلم. وعند بلوغه، أنشئ مسودة فاتورته بنقرة، أو دع ApixONN يجهّزها لك.",
"j.i2.h": "أو فوتر بالساعة.",
"j.i2.p": "تتحول الساعات المعتمدة إلى بنود فاتورة بسعر كل شخص. والساعة التي دخلت فاتورة لا تدخل غيرها.",
"j.m0": "الدفعة الأولى",
"j.m1": "الدفعة الثانية",
"j.m2": "الدفعة الثالثة",
"j.z1.h": "اكتملت القمة.",
"j.z1.p": "والآن ما كان الجميع ينتظره.",
"j.s0": "فوترت",
"j.s1": "ناقص ما كلّفك",
"j.s2": "ربحك",
"j.z2.h": "وهبّت النسمة.",
"j.z2.p": "الربح هو ما فوترته ناقص ما كلّفه العمل فعلًا: الساعات، وفواتير الموردين، والمصروفات المدفوعة، والمخزون. تجده لكل مشروع، قبل أن ينتهي.",
"j.k.h": "كل أبراجك في أفق واحد.",
"j.k.p": "تقرير واحد يريك هامش الربح في كل مشروع، فتعرف أيها يتنفس وأيها لا.",
"j.price": "شاهد الأسعار",
"j.l.h": "ما في الجدران.",
"j.l0.h": "الخطة",
"j.l0.p": "مراحل ومهام ومهام فرعية، بمسؤولين وتواريخ وخط زمني. والمهمة التي تنتظر غيرها لا تبدأ قبلها.",
"j.l1.h": "الفريق",
"j.l1.p": "الوقت المتاح لكل شخص، ومن هم بلا مشروع، وطلبات فريق ترتّب المرشحين حسب المهارة والوقت المتاح وسنوات الخدمة.",
"j.l2.h": "الساعات",
"j.l2.p": "يرى فريقك مهامه في البوابة، ويحدّث حالتها، ويسجّل وقته. ويعتمد المديرون الأسبوع.",
"j.l3.h": "التكلفة",
"j.l3.p": "الساعات، وفواتير الموردين المعتمدة، والمصروفات المدفوعة، والمخزون المصروف للمشروع. وتظهر أوامر الشراء المفتوحة ضمن المطلوب.",
"j.l4.h": "الفوترة",
"j.l4.p": "بالمَعالم أو بالساعة. ولا يمكن أن يتجاوز مجموع الدفعات قيمة العقد ثابت السعر.",
"j.l5.h": "المخاطر",
"j.l5.p": "قيّم كل خطر، وشاهدها كلها في شبكة واحدة، ودوّن ما ستفعله حيالها.",
"j.l6.h": "التنبيهات",
"j.l6.p": "عند اقتراب مَعلم أو تأخره، وعندما تقترب الموازنة من حدّها، وعندما تُسند إليك مهمة.",
"j.l7.h": "من البيع",
"j.l7.p": "عند تسجيل توقيع العميل على نطاق العمل، يُنشأ المشروع ويُرسل للموافقة.",
"j.q.h": "قبل أن تبني.",
"j.q.0": "في أي باقة أجد المشاريع؟",
"j.a.0": "في باقة Professional وكل ما فوقها. وتشمل التجربة المجانية كل الوحدات لمدة ١٤ يومًا.",
"j.q.1": "هل أدفع عمن يملأ سجل الدوام فقط؟",
"j.a.1": "لا. من يستخدم بوابة الموظف فقط لا يُحسب مستخدمًا مدفوعًا.",
"j.q.2": "من أين تأتي تكلفة الساعة؟",
"j.a.2": "من السعر الذي تحدده عند حجز الشخص للمشروع. وإن لم تحدده، يُحسب من راتبه.",
"j.q.3": "ماذا لو كان المشروع بعملة أخرى؟",
"j.a.3": "تُحوَّل كل فاتورة إلى عملة شركتك بسعر صرفها، فتقارن بين المشاريع.",
"j.cl.h": "ضع اسمك عليه.",
"j.nav.home": "الرئيسية",
"j.nav.l": "ما تشمله",
"j.ch0": "البرجيل",
"j.ch1": "الخطة",
"j.ch2": "الفريق",
"j.ch3": "الساعات",
"j.ch4": "الموازنة",
"j.ch5": "الفواتير",
"j.ch6": "الربح",
"j.ch7": "كل المشاريع",
"j.ch8": "ما تشمله",
"j.ch9": "أسئلة",
"j.ch10": "اسمك",
"j.skip": "انتقل إلى ما تشمله"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels are laid like a wall: course by course from the ground, taken away from the top ---- */
  let pins = [], tags = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    const holds = $$('.hold').map((h) => h.parentElement).map((sec) => ({ sec, t: top(sec), span: Math.max(1, sec.offsetHeight - vh) })), seq = (el) => { const [a, b] = (el.dataset.seq || ',').split(','); return [a ? +a : -9, b ? +b : null]; };
    pins = holds.map(({ sec, t, span }) => ({ t, span, w: .16 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = seq(el); return { el, a, b: b ?? 1 - .30 * vh / span, q: -1, fast: !!el.closest('.fall') }; }) }));
    tags = holds.flatMap(({ sec, t, span }) => $$('[data-pin]', sec).map((el) => { const [a, b] = seq(el); return { el, name: el.dataset.pin, t, span, a, b: b ?? 1 }; }));
  }
  const ROWS = 7, BR = 5;
  function lay(el, i) {
    const k = i * ROWS, r = Math.floor(k), off = r % 2 ? .5 : 0, n = Math.floor((k - r) * (BR + 1)), p = Math.min(1, Math.max(0, (n - off) / BR)) * 100, y0 = 100 - r / ROWS * 112, y1 = 100 - (r + 1) / ROWS * 112, x = (v) => `${isAr() ? 100 - v : v}%`;
    el.style.clipPath = `polygon(${x(0)} 101%,${x(0)} ${y1}%,${x(p)} ${y1}%,${x(p)} ${y0}%,${x(100)} ${y0}%,${x(100)} 101%)`;
  }
  function wall(y) {
    if (html.classList.contains('flat')) return;
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      const w = e.fast ? .018 : p.w; let i = Math.min(unit((f - e.a) / w), unit((e.b - f) / w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i; if (e.el.classList.contains('intro')) html.style.setProperty('--veil', i);
      if (i >= 1) e.el.style.clipPath = 'none'; else if (i <= 0) e.el.style.clipPath = 'inset(100% 0 0 0)'; else lay(e.el, i);
    } }
    if (!film) return;
    for (const g of tags) {
      const f = (y - g.t) / g.span, on = f > g.a && f < g.b; if (on !== g.on) { g.on = on; g.el.classList.toggle('on', on); } if (!on) continue; const q = film.pin(g.name); g.el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`;
      if (g.name[0] === 'b' && g.name !== 'budget') { const [a, b] = LOAD[+g.name[1]], s = film.state.pass, v = Math.round(a + (b - a) * s * s * (3 - 2 * s)); if (v !== g.v) { g.v = v; $('b', g.el).textContent = v + '%'; g.el.classList.toggle('full', v > 100); g.el.classList.toggle('free', v <= 50); } }
    }
  }
  const LOAD = [[70, 70], [125, 85], [90, 90], [10, 50], [60, 60]];   /* the same as LOADS in src/barjeel-track.js */
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  /* with reduced motion the film holds still on one good frame for each label */
  const STILL = [['hero', .1], ['plan', .24], ['plan', .8], ['crew', .4], ['crew', .8], ['hours', .7], ['budget', .8], ['bill', .5], ['bill', .9], ['breeze', .2], ['breeze', .47], ['breeze', .56], ['breeze', .8], ['breeze', 1], ['sky', .6], ['claim', .8]];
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
      const mod = await import(new URL('assets/barjeel.js?v=20261225a', document.baseURI)); await Promise.race([document.fonts.load('600 40px "Handjet"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createBarjeel(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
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
