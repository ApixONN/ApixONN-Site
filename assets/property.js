/* Property page: ties the scroll to the desert rose film and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"r.h1": "عقارك ينمو بابًا بابًا.",
"r.lead": "وردة الصحراء بلّورة تنمو في رمال الخليج، شفرةً بعد شفرة، حول مركز واحد. وهكذا يدير ApixONN العقارات: كل منزل أو محل شفرة، وكلها تجتمع في دفاتر واحدة.",
"r.go": "شاهد ما يُسجَّل في الدفاتر",
"r.d.p0": "أضف مبانيك وطوابقها ووحداتها مرة واحدة. يعرض لك المبنى طابقًا طابقًا، ولكل وحدة لونها: شاغرة أو مؤجرة أو محجوزة أو تحت الصيانة.",
"r.d.h": "كل شفرة باب.",
"r.l.p0": "نموذج واحد للمستأجر والمدة والإيجار والتأمين. ومتى أصبح العقد ساريًا، تظهر الوحدة مؤجرة وتتحدد مواعيد إيجارها.",
"r.l.p1": "ولا يمكن تأجير الوحدة نفسها لمستأجرَين في المدة نفسها. يوقفك النظام ويذكر لك العقد الآخر.",
"r.l.h": "أضئ واحدًا، ويتبعه الباقي.",
"r.c.n12": "كل شهر",
"r.c.n4": "كل ثلاثة أشهر",
"r.c.n1": "مرة في السنة",
"r.c.q": "كم مرة يدفع المستأجر؟",
"r.c.p0": "اكتب رقم الشيك الأول وتُكمَل البقية. يصلك تذكير قبل كل موعد بثلاثة أيام، وتذكير آخر في يومه. ومتى صُرف الشيك، سُجّل الإيجار مدفوعًا.",
"r.c.h": "شيك لكل موعد إيجار.",
"r.b.p0": "سجّله مرتجعًا مع السبب. تُلغى الدفعة، ويعود الإيجار مستحقًا، وتُفتح حالة متابعة. وإن أضفت غرامة، تُعدّ لك مسودة فاتورتها.",
"r.b.h": "وإذا ارتجع أحدها؟",
"r.g.p0": "هو مال المستأجر، لذلك يُسجَّل مبلغًا عليك لا إيرادًا لك، وله حساباته الخاصة.",
"r.g.p1": "وعند مغادرته، أعده إليه، أو سدّد به فاتورة لم تُدفع.",
"r.g.h": "التأمين يبقى محفوظًا.",
"r.r.p0": "سجّل المشكلة فتأخذ مهلة، أقصر كلما زاد استعجالها. حوّلها إلى أمر عمل، وأرسله إلى فريقك أو إلى مورّد.",
"r.r.p1": "اعتمد سعر المورّد، فتُعدّ مسودة فاتورته في المالية باسم المبنى الصحيح.",
"r.r.h": "يظهر شرخ، فيُصلَح.",
"r.m.p0": "خمسة مبانٍ. ما فوق الماء هو الإيجار الذي حققه كل مبنى.",
"r.m.h": "بعد المطر، مرآة.",
"r.n.p0": "الانعكاس هو ما كلّفه كل مبنى. وأحدها يكلّف أكثر مما يكسب. في ApixONN لكل مبنى أرباحه وخسائره، فلن يخفى عليك.",
"r.n.h": "والآن انظر إلى الأسفل.",
"r.pin0": "الإيجار",
"r.pin1": "التكلفة",
"r.e0": "يصل شيك بتاريخ لاحق",
"r.x0": "لا شيء بعد. يُسجَّل في القائمة، لكنه ليس مالًا.",
"r.e1": "ترسل فاتورة الإيجار",
"r.dr": "مدين",
"r.a0": "مستحق على المستأجر",
"r.cr": "دائن",
"r.a1": "إيراد الإيجار",
"r.e2": "يُصرف الشيك",
"r.a2": "النقد",
"r.e3": "يرتجع شيك بعد صرفه",
"r.x3": "يُعكس القيد السابق.",
"r.e4": "تستلم التأمين",
"r.a3": "نقد التأمينات",
"r.a4": "تأمينات مستحقة عليك",
"r.e5": "تعيد التأمين",
"r.e6": "تسدّد بالتأمين فاتورة لم تُدفع",
"r.e7": "تعتمد فاتورة صيانة",
"r.a5": "مصروف على ذلك المبنى",
"r.a6": "مستحق للمورّد",
"r.t.h": "ما يُسجَّل، ومتى.",
"r.t.p": "لا أحد يكتب هذه القيود. كل قيد تُنشئه الخطوة المذكورة في سطره.",
"r.t.0": "ما يحدث",
"r.o.h": "وما زالت تنمو.",
"r.o0": "مبانٍ تديرها لغيرك",
"r.op0": "لكل مالك كشف حساب: الإيجار المحصّل ناقصًا أتعابك ومصروفاته. اعتمده، ثم تُعدّ دفعة المالك مسودةَ فاتورة في المالية.",
"r.o1": "الماء والكهرباء",
"r.op1": "أدخل قراءة العداد، فيُحسب المبلغ، وبنقرة واحدة تُعدّ مسودة فاتورة المستأجر.",
"r.o2": "فحص الاستلام والتسليم",
"r.op2": "سجّل ما تجده. وإن وُجد خلل، أنشئ أمر العمل من الفحص نفسه.",
"r.o3": "الصيانة الدورية",
"r.op3": "حدّد كم مرة تحتاج المصاعد أو التكييف إلى زيارة، ويظهر أمر العمل في موعده.",
"r.o4": "عقود توشك أن تنتهي",
"r.op4": "تصلك التذكيرات قبل آخر يوم بـ ٩٠ و٦٠ و٣٠ و٧ أيام.",
"r.o5": "صفحة واحدة لما ينتظرك",
"r.op5": "شيكات حان إيداعها، وإيجارات متأخرة، وأعمال صيانة فات موعدها، وعقود تنتهي قريبًا، كلها معدودة لك.",
"r.q.h": "أسئلة في محلها.",
"r.q0": "هل تصدر فواتير الإيجار وحدها؟",
"r.qa0": "تقريبًا. نقرة واحدة تُعدّ مسودات كل فواتير الإيجار المستحقة، ثم يراجعها أحدكم ويرسلها.",
"r.q1": "ماذا لو زاد الإيجار عند التجديد؟",
"r.qa1": "أدخل المدة الجديدة ونسبة الزيادة، فتستمر الوحدات نفسها بالإيجار الجديد.",
"r.q2": "ماذا لو غادر المستأجر قبل الموعد؟",
"r.qa2": "أنهِ العقد بتحديد آخر يوم فيه. يتوقف الإيجار عنده، وتظهر الوحدة شاغرة من جديد.",
"r.q3": "هل يمكن اعتماد العقد قبل بدئه؟",
"r.qa3": "نعم. يُرسَل العقد للموافقة، ثم يُعتمد، وبعدها فقط يصبح ساريًا.",
"r.q4": "هل يمكنني تجربته؟",
"r.qa4": "نعم. وحدة العقارات مفعّلة من اليوم الأول في تجربتك لمدة ١٤ يومًا.",
"r.z.h": "ازرع وردتك.",
"r.nav.home": "الرئيسية",
"r.nav.l": "ما يُسجَّل",
"r.ch0": "البذرة",
"r.ch1": "الأبواب",
"r.ch2": "العقد",
"r.ch3": "الشيكات",
"r.ch4": "التأمين",
"r.ch5": "الصيانة",
"r.ch6": "المرآة",
"r.ch7": "ما يُسجَّل",
"r.ch8": "المزيد",
"r.ch9": "أسئلة",
"r.ch10": "وردتك"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;
  const WORDS = { en: { months: 'Jan,Feb,Mar,Apr,May,Jun,Jul,Aug,Sep,Oct,Nov,Dec'.split(',') }, ar: { months: 'يناير,فبراير,مارس,أبريل,مايو,يونيو,يوليو,أغسطس,سبتمبر,أكتوبر,نوفمبر,ديسمبر'.split(',') } };

  /* ---- chapters ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels grow like a crystal: every corner pushes out from one point, each at its own time ---- */
  const CUT = 26, late = [0, .30, .42, .34, .12, .04]; let pins = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    pins = $$('.hold').map((h) => h.parentElement).map((sec) => { const span = Math.max(1, sec.offsetHeight - vh); return { t: top(sec), span, w: .20 * vh / span, els: $$('[data-fx]', sec).map((el) => { const [a, b] = (el.dataset.seq || ',').split(','); return { el, plain: el.classList.contains('intro'), W: el.offsetWidth, H: el.offsetHeight, a: a ? +a : -9, b: b ? +b : 1 - .30 * vh / span, q: -1 }; }) }; });
  }
  function shard(e, i) {
    const { W, H } = e, c = e.plain ? 0 : CUT, x = isAr() ? (v) => W - v : (v) => v, P = [[0, H - c], [0, 0], [W - c, 0], [W, c], [W, H], [c, H]], o = [W * .08, H * .92];
    return `polygon(${P.map(([a, b], k) => { let t = unit((i - late[k]) / (1 - .42)); t = 1 - (1 - t) ** 3; const m = e.plain ? 40 : 0, gx = a + (a > W / 2 ? m : -m), gy = b + (b > H / 2 ? m : -m); return `${x(o[0] + (gx - o[0]) * t).toFixed(1)}px ${(o[1] + (gy - o[1]) * t).toFixed(1)}px`; }).join(',')})`;
  }
  function grow(y) {
    if (html.classList.contains('flat')) return;
    for (const p of pins) { const f = (y - p.t) / p.span; for (const e of p.els) {
      let i = Math.min(unit((f - e.a) / p.w), unit((e.b - f) / p.w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i;
      e.el.dataset.up = i >= 1 ? '1' : '0'; if (e.plain) e.el.parentElement.style.setProperty('--veil', i.toFixed(3)); e.el.style.pointerEvents = i > .5 ? '' : 'none'; e.el.style.clipPath = i <= 0 ? 'inset(100% 0 0 0)' : i >= 1 && e.plain ? 'none' : shard(e, i);
    } }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of pins) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* a chapter link opens on its label, not on the empty moment before it (the focus above does the scrolling) */
  marks.forEach((m) => m.addEventListener('click', (ev) => { const el = $(m.hash + ' .slip[data-fx]'); if (!el || html.classList.contains('flat')) return; ev.preventDefault(); history.replaceState(null, '', m.hash); el.tabIndex = -1; el.focus({ preventScroll: true }); }));

  /* ---- the two words that hang on the building that loses money ---- */
  const up = $('#pinUp'), down = $('#pinDown'); let pinned = '';
  function pinsAt() {
    const s = film && film.state, show = s && s.split > .97 && s.flood > .97 && s.tod < .9, a = show && s.cost < .02, b = show && s.cost > .98, k = `${show}${a}${b}${film ? film.pos.toFixed(0) : ''}`; if (k === pinned) return; pinned = k;
    up.classList.toggle('on', !!show); down.classList.toggle('on', !!b); if (!show) return;
    const r = $('#books .hold').getBoundingClientRect(); for (const [el, q] of [[up, film.blockAt(3, 0)], [down, film.blockAt(3, 1)]]) el.style.transform = `translate(${(q.x - r.left - el.offsetWidth / 2).toFixed(1)}px,${(q.y - r.top - (el === up ? el.offsetHeight + 6 : -6)).toFixed(1)}px)`;
  }

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = film.keys.filter((k) => k.at[1] > 0 && k.at[1] < 1 || k.at[0] === 'hero' && !k.at[1]); let b = ks[0]; for (const k of ks) if (Math.abs(k.y - y) < Math.abs(b.y - y)) b = k; film.still(b.y); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); grow(film && !reduced ? film.pos : scrollY); pinsAt(); }
  let rz, lw = innerWidth, lh = innerHeight; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (film) { film.layout(resolve); onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (film) film.layout(resolve); chapter(scrollY); }).observe($('main'));
  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = e.style.pointerEvents = ''; }); measure(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'), save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || (navigator.deviceMemory || 8) < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const mod = await import(new URL('assets/rose.js?v=20261225c', document.baseURI)); await Promise.race([Promise.all([document.fonts.load('700 40px "Handjet"', 'abc'), document.fonts.load('700 40px "Handjet"', 'يناير')]), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createRose(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced }); film.setWords(WORDS[isAr() ? 'ar' : 'en']);
      measure(); film.layout(resolve); await film.warm();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); film.active(false); film = null; html.classList.remove('live'); fallback(); });
      film.seek(scrollY, true); html.classList.add('live'); window.__loom = film; if (!reduced) film.start(); onScroll();
    } catch (e) { console.warn('3D unavailable', e); film = null; fallback(); }
  }
  measure(); chapter(scrollY); loop();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  $$('input[name=chq]').forEach((r) => r.addEventListener('change', () => { if (film) { film.setCount(+r.value); if (reduced) onScroll(); } }));
  const slug = $('#claimSlug'); slug.addEventListener('input', () => { if (film) { film.writeName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } });
  APX.onLang(() => { if (film) { film.setDir(isAr() ? -1 : 1); film.setWords(WORDS[isAr() ? 'ar' : 'en']); } pins.forEach((p) => p.els.forEach((e) => { e.q = -1; })); pinned = ''; relayout(); });
})();
