/* People and payroll page: ties the scroll to the caravan film, runs the three small controls, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"x.h1": "القافلة لا تترك أحدًا.",
"x.lead": "الأفراد والرواتب في ApixONN ERP: التعيين والإجازات والحضور والراتب على طريق واحد. سِر مع القافلة شهرًا، من الهلال إلى يوم الراتب.",
"x.go": "شاهد ما تشمله كل باقة",
"x.pin.new": "انضم اليوم",
"x.d1": "اليوم ١",
"x.join.h": "في القافلة من أول يوم.",
"x.join.p": "أضف الموظف مرة واحدة: وظيفته ومديره وعقده وحسابه البنكي. ومن هذا السجل تعمل الإجازات والحضور والراتب. وقبل انتهاء العقد بستين يومًا، يمكن أن يسألك ApixONN: هل تجدده؟",
"x.pin.in": "حضور 07:56",
"x.pin.late": "تأخر 12 دقيقة",
"x.pin.out": "إضافي 1:30",
"x.d6": "اليوم ٦",
"x.tracks.h": "لكل خطوة أثر.",
"x.tracks.p": "يسجّل الموظف حضوره وانصرافه من الهاتف أو المكتب. ويُحسب التأخير على دوامه هو، حتى في المناوبة الليلية. وإن نسي الانصراف، يسأله ApixONN عن الوقت. والعمل الإضافي الموافَق عليه يدخل في راتبه.",
"x.rest.l": "طريقة حساب الإجازة",
"x.rest.work": "أيام العمل فقط",
"x.rest.hol": "مع احتساب العطلة",
"x.rest.calx": "مع احتساب نهاية الأسبوع",
"x.rest.cal": "كل الأيام",
"x.camp.r": "وإن أُضيفت عطلة لاحقًا، يُعاد حساب الإجازات المحجوزة في أيامها.",
"x.pin.hol": "عطلة رسمية",
"x.pin.wk": "نهاية الأسبوع",
"x.d14": "اليوم ١٤",
"x.camp.h": "الراحة محسوبة كما تريد.",
"x.camp.p": "أسبوع إجازة، فيه نهاية أسبوع وعطلة رسمية. كم يومًا يُخصم من الرصيد؟ أنت تضع القاعدة.",
"x.pin.f0": "طُلب",
"x.pin.f1": "المدير",
"x.pin.f2": "الموارد البشرية",
"x.pin.f3": "تمت الموافقة",
"x.d20": "اليوم ٢٠",
"x.fires.h": "الموافقة تصل سريعًا.",
"x.fires.p": "طلب عمل إضافي أو عمل عن بُعد أو تغيير دوام؟ يذهب الطلب إلى المدير المباشر، ثم إلى الموارد البشرية: شخصان مختلفان. ويرى الجميع عند من هو الآن. وبدل الرفض، يمكن إعادته للتعديل.",
"x.d23": "اليوم ٢٣",
"x.lamps.h": "لكل واحد قنديله.",
"x.lamps.p": "بوابة الموظف تعمل على أي هاتف، بالعربية والإنجليزية. يطلب إجازة، ويسجّل حضوره، ويفتح قسيمة راتبه. ومن يستخدم البوابة فقط لا يُحسب مقعدًا مدفوعًا، فلا تدفع عنه.",
"x.stars.r": "والعرب قديمًا رأوا في السماء ناقة أيضًا.",
"x.pin.s0": "المبيعات المفوترة",
"x.pin.s1": "التحصيل في موعده",
"x.pin.s2": "الالتزام بالوقت",
"x.pin.s3": "المهام في موعدها",
"x.d26": "اليوم ٢٦",
"x.stars.h": "نهتدي بالنجوم نفسها.",
"x.stars.p": "لكل مجموعة مؤشرات أداء، وكل موظف يوافق على أهدافه. ونتائج كهذه تُملأ وحدها، من العمل المسجّل في النظام.",
"x.land.l": "حسب أنظمة",
"x.land.JO": "الأردن",
"x.land.SA": "السعودية",
"x.land.QA": "قطر",
"x.pin.p0": "+ الراتب الأساسي",
"x.pin.p1": "+ البدلات",
"x.pin.p2": "+ العمل الإضافي",
"x.pin.m0": "− السلفة",
"x.pin.m1": "− التأمينات",
"x.pin.m2": "− الضريبة",
"x.d28": "اليوم ٢٨",
"x.load.h": "الراتب، سطرًا سطرًا.",
"x.load.p": "يُضاف الراتب والبدلات والعمل الإضافي الموافَق عليه. ثم يُخصم قسط السلفة والتأمينات والضريبة. وتذكر القسيمة كل سطر باسمه.",
"x.d30": "اليوم ٣٠",
"x.arrive.h": "يوم الراتب. وصل الجميع.",
"x.arrive.p": "بعد اعتماد الرواتب، خطوة واحدة تجعل كل القسائم مدفوعة وتُرحّل القيود إلى دفترك. وملف التحويل للبنك يخرج من الرواتب نفسها.",
"x.cairn.n": "سنوات الخدمة",
"x.cairn.r": "قاعدة للمثال: أجر ٢١ يومًا عن كل سنة من أول خمس سنوات، و٣٠ يومًا عن كل سنة بعدها.",
"x.cairn.h": "حجر لكل سنة.",
"x.cairn.p": "حين يغادر الموظف، تُحسب مكافأة نهاية خدمته من سنواته معك والقاعدة التي وضعتها.",
"x.pl.h": "ما يسافر معك.",
"x.pl.a": "في كل باقة",
"x.ga.0": "ملفات الموظفين والعقود",
"x.ga.1": "الإجازات والعطل الرسمية",
"x.ga.2": "الحضور وساعات الدوام",
"x.ga.3": "الطلبات والموافقات",
"x.ga.4": "مؤشرات الأداء والتقييم",
"x.ga.5": "بوابة الموظف",
"x.pl.b": "من باقة",
"x.pl.b2": "فما فوق",
"x.gb.0": "الرواتب وقسائمها",
"x.gb.1": "أنظمة الضريبة والتأمينات",
"x.gb.2": "القروض والسلف",
"x.gb.3": "حصة المزايا في القسيمة",
"x.gb.4": "مكافأة نهاية الخدمة",
"x.gb.5": "ملفات التحويل البنكي",
"x.pl.n": "وتشمل تجربة ١٤ يومًا كل ما في القائمتين.",
"x.pl.p": "شاهد الأسعار",
"x.q.h": "قبل أن تنطلق.",
"x.q.0": "أنظمة أي دول مدمجة في الرواتب؟",
"x.a.0": "الأردن والسعودية وقطر وفرنسا. ولأي دولة أخرى، تُدخل بنفسك شرائح الضريبة وأنظمة التأمينات ونهاية الخدمة.",
"x.q.1": "من يُحسب مستخدمًا مدفوعًا؟",
"x.a.1": "كل من له مقعد في النظام الرئيسي، كالموارد البشرية والمالية. أما من يستخدم البوابة فقط فلا يُحسب.",
"x.q.2": "هل يرى الموظفون رواتب بعضهم؟",
"x.a.2": "ليس في البوابة: كلٌّ يرى قسائمه وقروضه فقط. وفي النظام الرئيسي، أنت تحدد من يرى الرواتب.",
"x.q.3": "هل يلزم أن يتساوى الدوام والإجازات بين الفرق؟",
"x.a.3": "لا. وزّع الموظفين على مجموعات، ولكل مجموعة أيام عملها ومناوباتها وإجازاتها ومؤشراتها.",
"x.q.4": "ما ملفات البنوك التي يصدرها؟",
"x.a.4": "ملفات حماية الأجور (WPS) لقطر والسعودية، وصيغة للبنوك الأردنية، وSEPA، وCSV. وترفع الملف إلى بنكك.",
"x.cl.h": "اكتب اسمك بين النجوم.",
"x.nav.home": "الرئيسية",
"x.nav.t": "ما تشمله الباقات",
"x.nav.p": "الأسعار",
"x.ch0": "الهلال",
"x.ch1": "الانضمام",
"x.ch2": "الحضور",
"x.ch3": "الإجازات",
"x.ch4": "الموافقات",
"x.ch5": "البوابة",
"x.ch6": "مؤشرات الأداء",
"x.ch7": "قسيمة الراتب",
"x.ch8": "يوم الراتب",
"x.ch9": "نهاية الخدمة",
"x.ch10": "الباقات",
"x.ch11": "أسئلة",
"x.ch12": "اسمك"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- the three controls ---- */
  /* Arabic counts change the noun: 1, 2, 3-10, 11-99 */
  const daysAr = (n) => { const r = n % 100; return r >= 3 && r <= 10 ? `${n} أيام` : r >= 11 ? `${n} يومًا` : `${n} يوم`; };
  const REST = { work: 4, hol: 5, calx: 6, cal: 7 };
  const LAND = {
    JO: ['Social security, and income tax each month from your own tax bands.', 'الضمان الاجتماعي، وضريبة الدخل كل شهر من شرائحك الضريبية.'],
    SA: ['GOSI for Saudi staff, no income tax, and a WPS file for the bank.', 'التأمينات الاجتماعية للموظف السعودي، وبلا ضريبة دخل، مع ملف حماية الأجور للبنك.'],
    QA: ['No income tax, and a WPS file for the bank.', 'بلا ضريبة دخل، مع ملف حماية الأجور للبنك.'],
  };
  const years = $('#years');
  function reckon() {
    const ar = isAr(), rest = $('input[name=rest]:checked').value, land = $('input[name=land]:checked').value, y = +years.value, d = Math.min(y, 5) * 21 + Math.max(0, y - 5) * 30;
    $('#restOut').textContent = ar ? daysAr(REST[rest]) : `${REST[rest]} days`; $('#landOut').textContent = LAND[land][ar ? 1 : 0];
    $('[data-at=m1]').classList.toggle('gone', land === 'QA'); $('[data-at=m2]').classList.toggle('gone', land !== 'JO');
    $('#yearsOut').textContent = y; years.style.setProperty('--f', `${(y - 1) / 19 * 100}%`); $('#daysOut').textContent = ar ? `أجر ${daysAr(d)}` : `${d} days of pay`;
    if (film) { film.setRest(rest); film.setLand(land); film.setYears(y); if (reduced) onScroll(); }
  }
  years.addEventListener('input', reckon); $$('input[name=rest],input[name=land]').forEach((r) => r.addEventListener('change', reckon));

  /* ---- chapters: the moon grows and wanes down the edge of the page ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels: sand blows off them, and later blows over them ---- */
  let pinned = []; const pinLis = $$('.pins li');
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    pinned = $$('.hold').map((h) => h.parentElement).map((sec) => { const span = Math.max(1, sec.offsetHeight - vh); return { t: top(sec), span, w: .18 * vh / span, pins: $$('.pins li', sec).map((el) => { const [a, b] = el.dataset.seq.split(',').map(Number); return { el, a, b, w: el.offsetWidth, h: el.offsetHeight }; }), els: $$('[data-fx]', sec).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, a: a ? +a : -9, b: b ? +b : 1 - .30 * vh / span, q: -1 }; }) }; });
  }
  function blow(y) {
    if (html.classList.contains('flat')) return; const rtl = isAr();
    for (const p of pinned) { const f = (y - p.t) / p.span; for (const e of p.els) {
      const inn = unit((f - e.a) / p.w), out = unit((e.b - f) / p.w), leaving = out < inn; let i = Math.min(inn, out); if (reduced) i = i > 0 ? 1 : 0; const key = leaving ? -i - 2 : i; if (key === e.q) continue; e.q = key;
      if (i >= 1) { e.el.style.clipPath = 'none'; continue; } if (i <= 0) { e.el.style.clipPath = 'inset(0 100% 0 0)'; continue; }
      const l = i * i * (3 - 2 * i) * 150 - 25, s = [], far = leaving ? 101 : -1; for (let k = 0; k <= 18; k++) { const v = k / 18; let x = l + Math.sin(v * 3.1 + .4) * 15 + Math.sin(v * 13 + i * 7) * 3.4 + Math.sin(v * 31 - i * 11) * 1.3; if (leaving) x = 100 - x; x = Math.max(-1, Math.min(101, x)); s.push(`${(rtl ? 100 - x : x).toFixed(2)}% ${(v * 100).toFixed(1)}%`); }
      const F = rtl ? 100 - far : far; e.el.style.clipPath = `polygon(${s.join(',')},${F}% 100%,${F}% 0%)`;
    } }
  }
  /* small labels pinned to things in the scene */
  function pinDown(y) {
    if (!film) return; const W = innerWidth, tops2 = [];
    for (const p of pinned) { if (!p.pins.length) continue; const f = (y - p.t) / p.span, near = f > -.05 && f < 1.05; for (const e of p.pins) {
      const on = near && f >= e.a && f <= e.b && !e.el.classList.contains('gone'); if (on !== e.on) { e.on = on; e.el.classList.toggle('on', on); } if (!near) continue; const at = film.at(e.el.dataset.at); let x = Math.max(12 + e.w / 2, Math.min(W - 12 - e.w / 2, at.x)), yy = at.y; if (on) { for (const o of tops2) if (Math.abs(o.x - x) < (o.w + e.w) / 2 + 6 && Math.abs(o.y - yy) < (o.h + e.h) / 2 + 4) yy = o.y + (o.h + e.h) / 2 + 5; tops2.push({ x, y: yy, w: e.w, h: e.h }); } e.el.style.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px) translate(-50%,-50%)`; } }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pinned) for (const e of p.els) if (e.el === el && !(e.q >= 1)) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = film.keys.filter((k) => !(k.at[0] === 'hero' && k.at[1] === 1)); let b = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(b.y - y)) b = k; film.still(b.y); pinDown(y); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); const y = film && !reduced ? film.pos : scrollY; blow(y); if (!reduced) pinDown(y); }
  let rz, lw = innerWidth, lh = innerHeight; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (film) { film.layout(resolve); onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (film) film.layout(resolve); chapter(scrollY); }).observe($('main'));
  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = ''; }); pinLis.forEach((e) => { e.style.transform = ''; }); measure(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'), save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || (navigator.deviceMemory || 8) < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const mod = await import(new URL('assets/caravan.js?v=20261226e', document.baseURI)); await Promise.race([document.fonts.load('600 40px "Handjet"', 'abc'), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createCaravan(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
      measure(); film.layout(resolve); reckon(); await film.warm();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); film.active(false); film = null; html.classList.remove('live'); fallback(); });
      film.seek(scrollY, true); html.classList.add('live'); window.__loom = film; if (!reduced) film.start(); onScroll();
    } catch (e) { console.warn('3D unavailable', e); film = null; fallback(); }
  }
  measure(); chapter(scrollY); reckon(); loop();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  const slug = $('#claimSlug'); slug.addEventListener('input', () => { if (film) { film.writeName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } });
  APX.onLang(() => { reckon(); if (film) film.setDir(isAr() ? -1 : 1); pinned.forEach((p) => p.els.forEach((e) => { e.q = -1; })); relayout(); });
})();
