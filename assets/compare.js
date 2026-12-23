/* Comparison page: ties the scroll to the pearl film, runs the price scale, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"c.h1": "احكم عليه كما تحكم على اللؤلؤ.",
"c.lead": "لم يكن تجّار اللؤلؤ في الخليج يكتفون بكلام البائع، بل يحتكمون إلى المنخل والميزان والضوء. وهذه ApixONN وخمسة أنظمة أخرى أمام الاختبارات الثلاثة.",
"cta.trial": "ابدأ تجربة مجانية ١٤ يومًا",
"c.skip": "انتقل إلى الجدول مباشرة",
"c.lot.h": "ستة على قماش واحد.",
"c.lot.p": "كان التجّار يضعون اللؤلؤ على قماش أحمر كي لا يخدعهم بريقه. القماش هنا واحد، والأسئلة واحدة للجميع، ونحن منهم.",
"c.s1.f": "الجميع يُبقي المحاسبة والمبيعات والمخزون والموافقات.",
"c.s1.h": "المنخل: ما المدمج فعلًا؟",
"c.s1.p": "عشر مهام تحتاجها كل شركة، نُسقطها على كل نظام. المدمج منها يبقى على النحاس، وما يحتاج منتجًا منفصلًا يسقط.",
"c.s2.h": "والآن، رواتب الخليج.",
"c.s2.p": "يسقط ثلاثة. رواتب NetSuite الخاصة به للولايات المتحدة فقط. أما Zoho فيثبت، إذ يغطي دول الخليج الست.",
"c.s3.h": "ثم مبنى للتأجير.",
"c.s3.p": "عقود إيجار وتأمينات وشيكات مؤجلة. مدمجة في ApixONN، وغيرها يحتاج تطبيقًا من شريك.",
"c.see": "شاهد الجدول",
"c.s4.h": "عُدّ ما بقي.",
"c.s4.p": "بقي في منخلنا عشرة من عشرة، والوردية موجودة جزئيًا فقط. نحن من اختار العشرة، فتحقّق منها: كل إجابة في الجدول.",
"c.sc.h": "الميزان: كم يكلّف؟",
"c.sc.l": "زِن ApixONN مقابل",
"c.sc.u": "عدد المستخدمين",
"c.l0.h": "الضوء: ماذا يوجد في الداخل؟",
"c.l0.p": "ارفع اللؤلؤة أمام اللهب فتظهر طبقاتها. وللسعر طبقات أيضًا.",
"c.l1.h": "رسوم قبل أول مستخدم.",
"c.l1.p": "يُعرض NetSuite عادةً برسوم منصة تقارب 999$ شهريًا، ثم يُضاف المستخدمون. أما ApixONN وOdoo وZoho وBusiness Central فبلا رسوم منصة.",
"c.l2.h": "القطع الناقصة.",
"c.l2.p": "يحتاج Business Central وSAP Business One إلى منتج شريك للرواتب، أي سعر ثانٍ ومورّد ثانٍ.",
"c.l3.h": "سعر لا تعرفه إلا بالسؤال.",
"c.l3.p": "لا ينشر NetSuite وSAP Business One أسعارهما، بل تطلب عرض سعر. أما أسعارنا فعلى هذا الموقع.",
"c.l4.h": "عناء الانتقال.",
"c.l4.p": "كل نظام يحتاج إعدادًا، ونظامنا كذلك. والتجربة تريك حجمه قبل أن تدفع لأحد.",
"c.hon.h": "أحيانًا، اشترِ اللؤلؤة الأخرى.",
"c.hon.p": "التاجر الأمين يخبرك متى لا تشتري منه.",
"c.hon.od": "لديك أقل من عشرة مستخدمين، أو تريد مكتبته الكبيرة جدًا من التطبيقات الإضافية.",
"c.hon.zo": "فريقك صغير وأكثر ما يحتاجه إدارة العملاء والبريد وأدوات التسويق.",
"c.hon.bc": "شركتك تعمل على Microsoft 365 ولديك شريك مايكروسوفت تثق به.",
"c.hon.ns": "لديك شركات تابعة في دول كثيرة، أو موظفون تدفع رواتبهم في الولايات المتحدة.",
"c.hon.sb": "تعمل أصلًا مع شريك SAP وتريد البقاء معه.",
"j.fin": "المحاسبة",
"j.fin.s": "الدفتر والفواتير والموازنات والأصول",
"g.2": "مدمج",
"j.sal": "المبيعات",
"j.sal.s": "العملاء المحتملون والعروض والطلبات",
"j.stk": "المخزون والمشتريات",
"j.stk.s": "أوامر الشراء والاستلام والمستودعات",
"j.apr": "الموافقات",
"j.apr.s": "عدة مستويات بالترتيب",
"j.prj": "المشاريع وتخطيط الموارد",
"j.prj.s": "من يعمل على ماذا، وبأي تكلفة",
"j.prj.sb": "مشاريع أساسية",
"j.hr": "الموارد البشرية والإجازات والحضور",
"j.hr.bc": "السجلات والغياب",
"j.hr.ns": "وحدة منفصلة",
"j.hr.sb": "سجلات الموظفين",
"j.prt": "الخدمة الذاتية للموظف",
"j.prt.s": "الإجازات والدوام وقسائم الرواتب",
"j.prt.bc": "سجلات الدوام فقط",
"j.prt.sb": "إضافة من شريك",
"j.mco": "عدة شركات",
"j.mco.s": "مع تقارير موحدة",
"j.mco.od": "باقة Custom",
"j.mco.zo": "دفاتر منفصلة تُجمع خارجها",
"j.mco.sb": "قاعدة بيانات لكل شركة تربطها إضافة",
"j.pay": "قواعد رواتب الخليج",
"j.pay.s": "التأمينات ونهاية الخدمة وملفات البنوك",
"j.pay.ax": "قطر والسعودية، ومعهما الأردن",
"j.pay.od": "الإمارات والسعودية والأردن، ولم نجد قطر",
"j.pay.zo": "دول الخليج الست",
"j.pay.bc": "إضافة من شريك",
"j.pay.ns": "رواتبه للولايات المتحدة فقط",
"j.pay.sb": "إضافة من شريك",
"j.pty": "العقارات",
"j.pty.s": "الوحدات والعقود والتأمينات والشيكات",
"j.pty.od": "تطبيقات من جهات أخرى",
"j.pty.zo": "لم نجدها",
"j.pty.bc": "لم نجدها",
"j.pty.ns": "تطبيقات من شركاء",
"j.pty.sb": "إضافة من شريك",
"p.fee": "رسوم المنصة",
"p.fee.ax": "لا توجد",
"p.fee.od": "لا توجد",
"p.fee.zo": "لا توجد",
"p.fee.bc": "لا توجد",
"p.fee.ns": "نحو 999$ شهريًا*",
"p.fee.sb": "بحسب الشريك",
"p.usr": "السعر عند الدفع سنويًا",
"p.usr.ax": "559$ شهريًا مع 25 مستخدمًا، ثم 12$ لكل مستخدم",
"p.usr.od": "61$ للمستخدم. لشركة واحدة: 31.10$",
"p.usr.zo": "37$ للموظف عند شمول الجميع، أو 90$ لمستخدم محدد",
"p.usr.bc": "80 إلى 110$ للمستخدم",
"p.usr.ns": "99 إلى 199$ للمستخدم*",
"p.usr.sb": "56 إلى 219$ للمستخدم*",
"p.pub": "السعر منشور",
"p.pub.ax": "نعم",
"p.pub.od": "نعم",
"p.pub.zo": "نعم",
"p.pub.bc": "نعم",
"p.pub.ns": "لا، بعرض سعر",
"p.pub.sb": "لا، بعرض سعر",
"p.run": "أين يعمل",
"p.run.ax": "السحابة أو خوادمك",
"p.run.od": "السحابة أو خوادمك",
"p.run.zo": "السحابة",
"p.run.bc": "السحابة أو خوادمك",
"p.run.ns": "السحابة",
"p.run.sb": "السحابة أو خوادمك",
"c.tb.h": "الدفتر.",
"g.1": "جزئيًا",
"g.0": "منفصل",
"c.tb.pick": "قارن ApixONN مع",
"c.tb.cap": "عشر مهام والسعر، في ApixONN وخمسة أنظمة أخرى",
"c.tb.n1": "* لا ينشر NetSuite وSAP Business One أسعارهما. هذه تقديرات من جهات أخرى وعروض موزّعين، قبل الإعداد والاستضافة.",
"c.tb.n2": "رُوجعت في 23 ديسمبر 2026 بالدولار الأمريكي. باقة ApixONN هنا هي Business، وتشمل الرواتب والمخزون. تختلف الأسعار بحسب البلد والإصدار والعقد، فتأكد من كل شركة. وجدت معلومة قديمة؟ راسلنا على <a href=\"mailto:info@apixonn.com\" dir=\"ltr\">info@apixonn.com</a> وسنصححها.",
"c.tb.src": "المصادر",
"c.tb.n3": "Odoo وZoho وMicrosoft Dynamics 365 وOracle NetSuite وSAP علامات تجارية لأصحابها، وتُذكر هنا للمقارنة فقط.",
"c.tb.all": "شاهد كل باقاتنا",
"c.cl.h": "والآن انظم عقدك.",
"c.nav.home": "الرئيسية",
"c.nav.table": "الجدول",
"c.ch1": "اللؤلؤة",
"c.ch2": "القماش",
"c.ch3": "المنخل",
"c.ch4": "الميزان",
"c.ch5": "الضوء",
"c.ch6": "اشترِ الأخرى",
"c.ch7": "الدفتر",
"c.ch8": "عقدك"
}/*END*/;
  /* per system (ApixONN, Odoo, Zoho One, Business Central, NetSuite, SAP B1), the ten jobs in table order: 2 built in, 1 in part, 0 separate */
  const GRADES = /*G*/[[2,2,2,2,2,2,2,2,2,2],[2,2,2,2,2,2,2,2,1,0],[2,2,2,2,2,2,2,1,2,0],[2,2,2,2,2,1,1,2,0,0],[2,2,2,2,2,1,2,2,0,0],[2,2,2,2,1,1,0,1,0,0]]/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- the scale: monthly cost, billed yearly ---- */
  const ours = { base: 559, seats: 25, seat: 12 };                    // Business plan; refreshed from the live plans below
  const mine = (n) => ours.base + Math.max(0, n - ours.seats) * ours.seat;
  const RIVAL = {
    od: { name: 'Odoo', cost: (n) => 61 * n, en: 'Odoo Custom at $61 a user.', ar: 'باقة Odoo Custom بسعر 61$ للمستخدم.' },
    zo: { name: 'Zoho One', cost: (n) => 37 * n, en: 'Zoho One at $37 each, which means licensing every employee.', ar: 'Zoho One بسعر 37$ للفرد، ويشترط شمول كل الموظفين.' },
    bc: { name: 'Business Central', cost: (n) => 80 * n, en: 'Business Central Essentials at $80 a user, before a payroll add-on.', ar: 'Business Central Essentials بسعر 80$ للمستخدم، قبل إضافة الرواتب.' },
    ns: { name: 'NetSuite', cost: (n) => 999 + 99 * n, en: 'Estimate: a $999 platform fee, then $99 a user. NetSuite doesn’t publish prices.', ar: 'تقدير: رسوم منصة 999$ ثم 99$ للمستخدم. لا ينشر NetSuite أسعاره.' },
    sb: { name: 'SAP Business One', cost: (n) => 108 * n, en: 'Estimate: $108 a user, from a US partner’s quote, before hosting and payroll. SAP doesn’t publish prices.', ar: 'تقدير: 108$ للمستخدم وفق عرض شريك أمريكي، قبل الاستضافة والرواتب. لا تنشر SAP أسعارها.' },
  };
  const money = (v) => '$' + Math.round(v).toLocaleString('en-US'), iso = (s) => `<bdi dir="ltr">${s}</bdi>`;
  const users = $('#users'), out = $('#usersOut'), verdict = $('#verdict'), basis = $('#basis'), panA = $('#panA'), panB = $('#panB');
  function reckon() {
    const n = +users.value, r = RIVAL[$('input[name=rival]:checked').value], a = mine(n), b = r.cost(n), ar = isAr(), d = Math.abs(a - b), R = iso(r.name);
    out.textContent = n; users.style.setProperty('--f', `${(n - 5) / 195 * 100}%`); $('i', panA).textContent = money(a); $('b', panB).textContent = r.name; $('i', panB).textContent = money(b);
    verdict.innerHTML = d / Math.max(a, b) < .02 ? (ar ? 'متعادلان تقريبًا.' : 'Close to level.') : a < b ? (ar ? `ApixONN أقل بـ ${iso(money(d))} شهريًا.` : `ApixONN costs ${iso(money(d))} less a month.`) : (ar ? `${R} أقل بـ ${iso(money(d))} شهريًا. اشترِه.` : `${R} costs ${iso(money(d))} less a month. Buy that one.`);
    basis.textContent = ar ? `${r.ar} وApixONN Business بسعر ${money(ours.base)} مع ${ours.seats} مستخدمًا، ثم ${money(ours.seat)} لكل مستخدم. كلها بالدفع السنوي.` : `${r.en} ApixONN Business is ${money(ours.base)} with ${ours.seats} users, then ${money(ours.seat)} each. All billed yearly.`;
    const top = Math.max(a, b); if (film) { film.load({ a: 22 * a / top, b: 22 * b / top, tilt: -.34 * Math.tanh(Math.log(b / a) * .85) }); if (reduced) onScroll(); }
  }
  users.addEventListener('input', reckon); $$('input[name=rival]').forEach((r) => r.addEventListener('change', reckon));
  fetch(`${APX.api}/public/plans`, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((b) => {
    const p = ((b && b.data) || []).find((x) => x.code === 'business'); if (!p || !(p.base_price > 0)) return;
    ours.base = Math.round(p.base_price * .8); ours.seats = p.base_seats || 25; ours.seat = Math.round(p.seat_price * .8); reckon();
  }).catch(() => { /* keep the printed prices */ });

  /* ---- table: on narrow screens, one rival at a time ---- */
  $$('input[name=col]').forEach((r) => r.addEventListener('change', () => { $('#cmp').dataset.show = r.value; }));

  /* ---- chapters on the cord ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels open like an iris where they stand, and close before the scene goes ---- */
  let pins = [];
  function measure() {
    const vh = pinH(), hs = $$('.hold').map((h) => h.parentElement), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    pins = hs.map((sec) => { const span = Math.max(1, sec.offsetHeight - vh); return { sec, t: top(sec), span, w: .14 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, a: a ? +a : -9, b: b ? +b : sec.id === 'light' ? 9 : 1 - .36 * vh / span, q: -1 }; }) }; });
  }
  function iris(y) {
    if (html.classList.contains('flat')) return;
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      let i = Math.min(unit((f - e.a) / p.w), unit((e.b - f) / p.w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i;
      e.el.style.clipPath = i >= 1 ? 'none' : `circle(${(i * i * (3 - 2 * i) * 150).toFixed(1)}% at ${isAr() ? 100 : 0}% 100%)`;
    } }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- name tags that follow the pearls, sieves and pans ---- */
  const lotTags = $$('#lotNames li'), sieveTags = $$('#sieveNames li');
  const hide = (el) => { if (el.style.opacity !== '0') el.style.opacity = '0'; };
  const put = (el, q, show) => { el.style.opacity = show; el.style.transform = `translate(-50%,-50%) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; };
  function tags(y) {
    const at = (id) => { const s = $('#' + id); return (y - top(s)) / Math.max(1, s.offsetHeight - pinH()); };
    const l = at('lot'), s = at('sieve'), c = at('scale'); const tall = film.portrait; if (l <= -.2 || l >= 1.1) lotTags.forEach(hide); if (s <= -.2 || s >= 1.1) sieveTags.forEach(hide); if (c <= -.2 || c >= 1.1) [panA, panB].forEach(hide);
    if (l > -.2 && l < 1.1) lotTags.forEach((li, i) => { const [x, h, z, n] = film.lotAt(i); put(li, film.project(x, h - .05, z - .5), n > .98 && l > .24 && l < .93 ? 1 : 0); });
    if (s > -.2 && s < 1.1) sieveTags.forEach((li, i) => { const [x, h, z] = film.sieveAt(i); put(li, film.project(x, h, z), s > .06 && s < .95 ? 1 : 0); const n = film.counts[i] || 0, b = $('i', li), v = `${n}/10`; if (b.textContent !== v) b.textContent = v; });
    if (c > -.2 && c < 1.1) [panA, panB].forEach((el, i) => { const [x, h, z] = film.panAt(!i); const q = film.project(x, h - (tall ? .42 : .22), z); q.x = Math.max(el.offsetWidth / 2 + 14, Math.min(innerWidth - el.offsetWidth / 2 - 14, q.x)); put(el, q, c > .16 && c < .92 ? 1 : 0); });
  }

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = film.keys.filter((k) => k.at[1] >= 0); let b = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(b.y - y)) b = k; film.still(b.y); tags(b.y); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); const y = film && !reduced ? film.pos : scrollY; iris(y); if (film && !reduced) tags(y); }
  let rz, lw = innerWidth, lh = innerHeight; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (film) { film.layout(resolve); onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (film) film.layout(resolve); chapter(scrollY); }).observe($('main'));
  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = e.style.visibility = ''; }); measure(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'), save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || (navigator.deviceMemory || 8) < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const mod = await import(new URL('assets/pearl.js?v=20261224b', document.baseURI)); await Promise.race([document.fonts.load('700 40px "Readex Pro"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createPearl(canvas, { dir: isAr() ? -1 : 1, grades: GRADES, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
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
