/* Stock page: ties the scroll to the souq film and holds the page's Arabic. The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"x.h1": "كل دلّة ولها حساب.",
"x.lead": "اتبع 32 دلّة قهوة في سوق خليجي، من لحظة طلبها إلى لحظة بيعها. هكذا يعمل المخزون والمشتريات في ApixONN ERP.",
"x.go": "تخطَّ الجولة",
"x.ask.h": "اسأل الرف أولًا.",
"x.ask.p": "يحتاج أحدهم إلى 42 دلّة فيطلبها من بوابة الموظف. ويأتيه الرد فورًا: في المستودع 10 منها. فيطلب 32 فقط.",
"x.gate.h": "على الباب عارضتان.",
"x.gate.p": "قبل أن يخرج أي أمر شراء، يُراجع على الموازنة ويوافق عليه شخص غير الذي كتبه. وإن تجاوز الموازنة، فلا يرفع العارضة إلا المدير المالي.",
"x.arrive.h": "طلبنا 32. ووصلت 2 مبعوجتين.",
"x.arrive.p": "ارفض المبعوجتين واذكر السبب. تدخل الـ30 الباقية إلى المخزون، وتبقى الاثنتان مفتوحتين على الأمر، ويصل إشعار إلى المشتري ليطلب بديلًا.",
"x.match.h": "الفاتورة تقول 32.",
"x.match.p": "لكنك استلمت 30 فقط، فتتوقف الفاتورة المطابقة للاستلام عند 30. وإن اختلف السعر بأكثر من 5%، فلا بد من موافقة المدير المالي. ويمكنك تغيير هذه النسبة.",
"x.cost.h": "تكلفة واحدة، وهي الحقيقية.",
"x.cost.p": "10 دلال قديمة بسعر <bdi>60 ر.ق</bdi> للواحدة، و30 جديدة بسعر <bdi>80 ر.ق</bdi>. المتوسط 75. أضف <bdi>200 ر.ق</bdi> للشحن فيصبح 80. ومن هذه التكلفة يُحسب ربحك.",
"x.stores.h": "انقل الدلال، لا المال.",
"x.stores.p": "أرسل 12 إلى مستودعك الثاني. لكل مستودع كميته، وملصق رف يدلّك أين تبحث. وتبقى القيمة الإجمالية <bdi>3,200 ر.ق</bdi>.",
"x.count.h": "الدفاتر تقول 28. والقطة تقول 27.",
"x.count.p": "اجرد المستودع وسجّل الفرق مع ذكر السبب. فتطابق الدفاتر الرف، وتُشطب دلّة واحدة قيمتها <bdi>80 ر.ق</bdi>. وإن حددت سقفًا، تنتظر الفروق الأكبر موافقة شخص ثانٍ.",
"x.sell.h": "أرسل الفاتورة، والرف يتبعها.",
"x.sell.p": "أصدر فاتورة بـ6 دلال، فتخرج 6 من المخزون لحظة إرسالها، بتكلفة <bdi>80 ر.ق</bdi> للواحدة. فترى كم كلّفك البيع، لا كم جلب فقط. المخزون لا يكفي؟ لا تُرسل الفاتورة.",
"x.mo.h": "وخلف الطاولة أيضًا.",
"x.mo.0": "ماذا تشتري بعد ذلك",
"x.mp.0": "تقرير يبيّن ما أوشك على النفاد وكم تطلب منه، من واقع مبيعاتك ومدد التوريد لديك.",
"x.mo.1": "ما هو في الطريق",
"x.mp.1": "كل بند لم يصل كاملًا، وموعد وصوله، وعدد أيام تأخره.",
"x.mo.2": "مستلم ولم يُفوتر",
"x.mp.2": "بضاعة عندك ولم تصلك فاتورتها بعد، فلا تفاجئك الفاتورة.",
"x.mo.3": "بضاعة تعود",
"x.mp.3": "مرتجع العميل يعود إلى المستودع الذي خرج منه، وبالتكلفة التي خرج بها.",
"x.mo.4": "من لديه ماذا",
"x.mp.4": "سلّم موظفًا حاسوبًا من المستودع، فيظهر في بوابته إلى أن يعيده.",
"x.mo.5": "بطاقة لكل صنف",
"x.mp.5": "كل حركة دخول وخروج، بتكلفتها والرصيد بعدها. بصيغتي Excel وPDF.",
"x.q.h": "إجابات صريحة.",
"x.q.0": "هل لكل مستودع تكلفته؟",
"x.a.0": "لا. لكل صنف متوسط تكلفة واحد على مستوى الشركة، فلا تتغير قيمته عند نقله.",
"x.q.1": "هل يعدّ كل رف؟",
"x.a.1": "لا. الكميات مسجلة لكل مستودع، وملصق الرف يدل على المكان.",
"x.q.2": "هل يطلب من تلقاء نفسه؟",
"x.a.2": "لا. التقرير يقول ماذا تشتري وكم، والقرار لشخص.",
"x.q.3": "هل يتتبع أرقام الدفعات أو الأرقام التسلسلية؟",
"x.a.3": "ليس اليوم. إن كنت تحتاجها، فأخبرنا قبل أن تبدأ.",
"x.q.4": "في أي باقة؟",
"x.a.4": "باقة Business: <bdi dir=\"ltr\" data-p=\"business.base\">$699</bdi> شهريًا وتشمل <bdi dir=\"ltr\" data-p=\"business.seats\">25</bdi> مستخدمًا. والتجربة المجانية فيها كل شيء. <a href=\"pricing.html\">كل الأسعار</a>",
"x.cl.h": "ضع اسمك فوق الباب.",
"x.nav.home": "الرئيسية",
"x.nav.c": "المقارنة",
"x.ch0": "السوق",
"x.ch1": "الطلب",
"x.ch2": "الموافقة",
"x.ch3": "الاستلام",
"x.ch4": "مطابقة الفاتورة",
"x.ch5": "التكلفة",
"x.ch6": "المستودعات",
"x.ch7": "الجرد",
"x.ch8": "البيع",
"x.ch9": "والمزيد",
"x.ch10": "أسئلة",
"x.ch11": "متجرك"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  const T = { en: document.title, ar: 'المخزون والمشتريات في ApixONN ERP: كل دلّة ولها حساب' }, retitle = () => { document.title = T[document.documentElement.lang] || T.en; }; retitle(); new MutationObserver(retitle).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  let film = null;

  /* ---- the plan's price, refreshed from the live plans ---- */
  const PLAN = { base: 699, seats: 25 };
  const reckon = () => $$('[data-p]').forEach((e) => { const k = e.dataset.p.split('.')[1], s = k === 'base' ? '$' + Math.round(PLAN.base).toLocaleString('en-US') : String(PLAN[k]); if (e.textContent !== s) e.textContent = s; });
  fetch(`${APX.api}/public/plans`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((b) => {
    const q = ((b && b.data) || []).find((p) => p.code === 'business'); if (!q || !(q.base_price > 0)) return; PLAN.base = +q.base_price; if (q.base_seats) PLAN.seats = +q.base_seats; reckon();
  }).catch(() => { /* keep the printed price */ });

  /* ---- chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels roll out like an awning, then roll back up ---- */
  let pins = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    pins = $$('.hold').map((h) => h.parentElement).map((sec) => { const span = Math.max(1, sec.offsetHeight - vh); return { sec, t: top(sec), span, w: .16 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, a: a ? +a : -9, b: b ? +b : 1 - .30 * vh / span, q: -1 }; }) }; });
    const pad = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0; for (const p of pins) { const a = Math.min(...p.els.map((e) => e.a)); p.sec.style.scrollMarginTop = a > 0 && !html.classList.contains('flat') ? `${-Math.ceil(p.span * (a + p.w * 1.3) + pad)}px` : ''; } /* chapter links stop where the label is fully out */
  }
  function tide(y) {
    if (html.classList.contains('flat')) return;
    $('#hero').style.setProperty('--shade', String(1 - unit(((y - pins[0].t) / pins[0].span - .42) / .3)));
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      let i = Math.min(unit((f - e.a) / p.w), unit((e.b - f) / p.w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i;
      if (i >= 1) { e.el.style.setProperty('--r', 1); e.el.style.clipPath = 'none'; continue; } if (i <= 0) { e.el.style.clipPath = 'inset(100% 0 0 0)'; continue; }
      const r = i * i * (3 - 2 * i); e.el.style.setProperty('--r', r.toFixed(4)); e.el.style.clipPath = `inset(-4px -8px calc(${((1 - r) * 100).toFixed(2)}% - 24px) -8px)`;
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
      const mod = await import(new URL('assets/souq.js?v=20261223a', document.baseURI)); await Promise.race([document.fonts.load('600 40px "Handjet"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createSouq(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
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
