/* Finance page: ties the scroll to the dhow film, places the tags on things in it, and holds the page's Arabic.
   The page is complete without the 3D; ?flat shows that version. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, APX = window.APX, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, isAr = () => html.dir === 'rtl';
  const AR = /*AR*/{
"v.h1": "دفاتر لا تميل.",
"v.lead": "كان النوخذة يحفظ رحلته كلها في دفتر واحد: ما حُمِّل، وما له وما عليه، وما دُفع. وهذا الدفتر يمسكه ApixONN لشركتك، ويكتب فيه وأنت تعمل.",
"v.go": "انتقل إلى القائمة الكاملة",
"v.lo.0": "عرض سعر",
"v.lo.1": "أمر بيع",
"v.lo.2": "فاتورة",
"v.lo.3": "مدفوعة",
"v.lo.h": "اكتبها مرة واحدة.",
"v.lo.p": "يتحوّل عرض السعر إلى أمر بيع، ثم إلى فاتورة، ببنوده وأسعاره وضريبته كما هي. وما عليك إلا أن تؤكد كل خطوة. وإن دفع العميل على دفعات، تعرف الفاتورة ما بقي منها.",
"v.ba.0": "على العميل <bdi dir=\"ltr\">5,250</bdi>",
"v.ba.1": "المبيعات <bdi dir=\"ltr\">5,000</bdi>",
"v.ba.2": "الضريبة <bdi dir=\"ltr\">250</bdi>",
"v.ba.h": "كل مبلغ يُكتب مرتين.",
"v.ba.p": "أرسل الفاتورة، فيُسجَّل طرفاها في الدفتر معًا. وإن لم يتوازن القيد، رفضه النظام.",
"v.cr.0": "الرواتب",
"v.cr.1": "بضاعة مستلمة",
"v.cr.2": "مطالبة مصروفات",
"v.cr.h": "كل فريق يأتي بقيوده.",
"v.cr.p": "تُعتمد الرواتب، أو تصل البضاعة، أو يُوافَق على مطالبة مصروفات، فيُكتب قيد كل منها في الدفتر نفسه. وتراجع المالية القيود بدل أن تكتبها.",
"v.mi.0": "دفترك",
"v.mi.1": "بقي بند واحد",
"v.mi.2": "الفرق <bdi dir=\"ltr\">0.00</bdi>",
"v.mi.h": "البنك صورة دفترك في الماء.",
"v.mi.p": "أدخل الرصيد الختامي من كشف البنك، وعلّم البنود المطابقة. ولا تُقفَل التسوية حتى يصبح الفرق صفرًا.",
"v.de.0": "المصروف والملتزم به",
"v.de.1": "المتبقي من الموازنة",
"v.de.2": "العمق لا يكفي: اذكر السبب",
"v.de.h": "اعرف ما تحت سفينتك.",
"v.de.p": "عند الموافقة على أمر شراء، يقيس النظام الموازنة: ما صُرف، وما التُزم به، وهذا الأمر فوقهما. فإن تجاوزها، فلا يوافق إلا من خوّلته بذلك، وعليه أن يذكر السبب.",
"v.fl.h": "سفن كثيرة، وتقرير واحد.",
"v.fl.p": "لكل شركة دفاترها وعملتها. وتصدر الميزانية العمومية وقائمة الدخل للمجموعة بعملة واحدة، وفق أسعار الصرف التي تدخلها.",
"v.ga.0": "فاتورة <bdi dir=\"ltr\">32,000</bdi>",
"v.ga.1": "مدير المالية: موافق",
"v.ga.2": "الرئيس المالي: موافق",
"v.ga.h": "مصباحان، ثم تنزل السلسلة.",
"v.ga.p": "حدّد من يوافق بحسب المبلغ: شخص واحد للفاتورة الصغيرة، واثنان أو ثلاثة للكبيرة. ولا أحد يوافق على مستند أعدّه بنفسه، إلا إذا قررت السماح بذلك.",
"v.st.0": "المبيعات",
"v.st.1": "القيود التي وراءها",
"v.st.h": "اقرأ سنتك في النجوم.",
"v.st.p": "ميزان المراجعة، وقائمة الدخل، والميزانية العمومية، والتدفقات النقدية، ومن عليه لك ومن له عليك. وافتح أي حساب، تجد كل قيد وراء رصيده.",
"v.ho.0": "ربح السنة",
"v.ho.1": "الأرباح المحتجزة",
"v.ho.h": "القُفّال.",
"v.ho.p": "ينتهي الموسم، وتعود السفن إلى الديار، وتُصفّى الحسابات. وهكذا تنتهي سنتك المالية: عاين الإقفال، ثم نفّذه، فينقل قيد واحد الربح إلى الأرباح المحتجزة.",
"v.ca.h": "ما على متنها.",
"v.ca.0": "ما يدخل",
"v.ca.0.0": "عروض أسعار وأوامر بيع وفواتير وإشعارات دائنة",
"v.ca.0.1": "دفعات جزئية، وسند قبض واحد لعدة فواتير",
"v.ca.0.2": "شيكات العملاء المؤجلة: مستلمة أو مودعة أو محصّلة أو مرتجعة",
"v.ca.0.3": "من تأخر في السداد، ومنذ متى",
"v.ca.1": "ما يخرج",
"v.ca.1.0": "فواتير موردين تُطابَق مع أمر الشراء والبضاعة المستلمة، إن استخدمتهما",
"v.ca.1.1": "رقم فاتورة المورد لا يُقبل مرتين",
"v.ca.1.2": "مطالبات مصروفات تُعتمد ثم تُدفع",
"v.ca.1.3": "الموازنة مقابل الفعلي، لكل حساب وشهر",
"v.ca.2": "دفتر الأستاذ",
"v.ca.2.0": "القيد المرحّل لا يُعدَّل، بل يُعكَس، ويبقى القيدان مرتبطين",
"v.ca.2.1": "أقفل الشهر، فلا يُرحَّل فيه شيء بعدها",
"v.ca.2.2": "أصول ثابتة، وإهلاك تشغّله كل شهر",
"v.ca.2.3": "من أنشأ كل قيد، ومن رحّله، ومتى",
"v.ca.3": "الضريبة والعملات",
"v.ca.3.0": "رموز الضريبة ونسبها كما تحددها",
"v.ca.3.1": "تقرير إقرار ضريبي يطابق الدفتر، ثم يقفل فترته",
"v.ca.3.2": "فواتير ضريبية بعناوين عربية وإنجليزية",
"v.ca.3.3": "فروق العملة تُسجَّل عند سداد فاتورة بعملة أجنبية",
"v.fa": "تبدأ المالية الكاملة من باقة Professional. وتنضم الرواتب والمخزون والمشتريات في باقة Business. أما التجربة فتشمل كل الوحدات.",
"v.fa.b": "شاهد الأسعار",
"v.fa.g": "اقرأ دليل المالية",
"v.q.h": "قبل أن تُبحر.",
"v.q.0": "هل يرتبط بالبنك؟",
"v.a.0": "لا. تُدخل الرصيد الختامي وتعلّم البنود بنفسك. ويحسب النظام الفرق ويعرض ما بقي.",
"v.q.1": "هل يرسل الإقرار الضريبي إلى الهيئة؟",
"v.a.1": "لا. يجهّز الأرقام من دفترك ويقفل الفترة، وتقدّم الإقرار بنفسك.",
"v.q.2": "من أين تأتي أسعار الصرف؟",
"v.a.2": "تُدخلها أنت مع تاريخها. وإن كان السعر ناقصًا، فلا يُسجَّل القيد حتى تضيفه.",
"v.q.3": "ماذا لو سجّلنا شيئًا خطأ؟",
"v.a.3": "اعكس القيد واذكر السبب. ويبقى القيد الأول وعكسه في السجل.",
"v.cl.h": "سمِّ سفينتك.",
"v.nav.home": "الرئيسية",
"v.nav.t": "ما على متنها",
"v.nav.p": "الأسعار",
"v.ch0": "الإبحار",
"v.ch1": "المبيعات",
"v.ch2": "القيد المزدوج",
"v.ch3": "الفرق الأخرى",
"v.ch4": "البنك",
"v.ch5": "الموازنات",
"v.ch6": "الشركات",
"v.ch7": "الموافقات",
"v.ch8": "التقارير",
"v.ch9": "نهاية السنة",
"v.ch10": "ما على متنها",
"v.ch11": "أسئلة",
"v.ch12": "سفينتك"
}/*END*/;
  APX.extraAR = AR; if (APX.lang() === 'ar') APX.applyLang('ar');
  let film = null;

  /* ---- chapters: knots on a sounding line ---- */
  const marks = $$('#selvedge a'), secs = marks.map((a) => $('#' + a.dataset.ch)), wove = $('#selvedge .wove'); let tops = [];
  const top = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const pinH = () => $('#hero .hold').offsetHeight || innerHeight, unit = (v) => Math.max(0, Math.min(1, v));
  function chapter(y) { const max = document.body.scrollHeight - innerHeight; wove.style.height = `${3 + y / max * 94}%`; let k = 0; tops.forEach((t, i) => { if (y >= t - innerHeight * .5) k = i; }); marks.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

  /* ---- labels go up like a lateen sail: from the low corner, along a slanting yard ---- */
  let holds = [];
  function measure() {
    const vh = pinH(), max = document.body.scrollHeight - innerHeight; tops = secs.map((s) => top(s)); marks.forEach((a, i) => { a.style.top = `${Math.min(97, 3 + tops[i] / max * 94)}%`; });
    holds = $$('.hold').map((h) => h.parentElement).map((sec) => { const span = Math.max(1, sec.offsetHeight - vh), rd = (el, d) => { const [a, b] = (el.dataset.seq || ',').split(','); return { a: a ? +a : -9, b: b ? +b : d }; };
      return { t: top(sec), span, w: .20 * vh / span, slip: $('.slip,.label', sec), els: $$('[data-fx]', sec).map((el) => ({ el, q: -1, ...rd(el, 1 - .26 * vh / span) })), tags: $$('.pin', sec).map((el) => ({ el, k: el.dataset.pin, on: null, w: el.offsetWidth, h: el.offsetHeight, ...rd(el, 1 - .10 * vh / span) })) }; });
  }
  function hoist(y) {
    if (html.classList.contains('flat')) return; const W = innerWidth, H = innerHeight, rtl = isAr();
    for (const p of holds) {
      const f = (y - p.t) / p.span;
      for (const e of p.els) {
        let i = Math.min(unit((f - e.a) / p.w), unit((e.b - f) / p.w)); if (reduced) i = i > 0 ? 1 : 0; if (i === e.q) continue; e.q = i; if (e.el.className === 'intro') e.el.parentElement.style.setProperty('--k', i.toFixed(2));
        if (i >= 1) { e.el.style.clipPath = 'none'; continue; } if (i <= 0) { e.el.style.clipPath = 'inset(100% 0 0 0)'; continue; }
        const k = i * i * (3 - 2 * i), lo = 100 - 230 * k, hi = 210 - 240 * k, b = (hi - 100) / (hi - lo), x = (v) => `${rtl ? 100 - v : v}%`; e.el.style.clipPath = hi > 100 ? `polygon(${x(0)} 101%,${x(0)} ${lo}%,${x((1 - Math.max(0, b)) * 100)} 101%)` : `polygon(${x(0)} 101%,${x(0)} ${lo}%,${x(100)} ${hi}%,${x(100)} 101%)`;
      }
      const put = []; for (const g of p.tags) {
        const on = !!film && f >= g.a && f < g.b && f > -.2 && f < 1.02; let at = on ? film.pinAt(g.k) : null; const show = !!at && at.x > -40 && at.x < W + 40;
        if (show !== g.on) { g.on = show; g.el.classList.toggle('on', show); } if (!show) continue;
        const below = g.el.classList.contains('below'), hw = g.w / 2 + 8; at = { x: Math.max(hw, Math.min(W - hw, at.x)), y: below ? Math.max(80, Math.min(H - g.h - 30, at.y + 22)) : Math.max(82 + g.h, Math.min(H - 10, at.y)) };
        /* two tags in the same spot: the later one gets a longer string */
        let up = 0; if (!below) for (const o of put) if (Math.abs(o.x - at.x) < o.hw + hw - 10 && Math.abs(o.y - (at.y - up)) < g.h + 2) up = Math.max(up, at.y - o.y + g.h - 14); if (up !== g.up) { g.up = up; g.el.style.setProperty('--s', `${20 + up}px`); } put.push({ x: at.x, y: at.y - up, hw });
        g.el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) translate(-50%,${below ? '0' : '-100%'})`;
      }
    }
  }
  document.addEventListener('focusin', (ev) => { const el = ev.target.closest && ev.target.closest('[data-fx]'); if (!el) return; for (const p of holds) for (const e of p.els) if (e.el === el && e.q < 1) scrollTo({ top: p.t + p.span * (Math.max(0, e.a) + Math.min(1, e.b)) / 2 }); });

  /* ---- the film ---- */
  const canvas = $('#loom'), scenes = $$('.scene');
  const resolve = (id, f) => { const el = document.getElementById(id); return el ? top(el) + f * Math.max(1, el.offsetHeight - pinH()) : null; };
  const inView = (y) => scenes.some((s) => { const t = top(s); return t < y + innerHeight + 40 && t + s.offsetHeight > y - 40; });
  /* with reduced motion the picture stands still: one clear moment per scene */
  const STILL = { hero: 0, load: .62, balance: .88, crew: .74, mirror: .78, depth: .70, fleet: .72, gate: .76, stars: .76, home: .66, claim: .6 };
  function onScroll() {
    const y = scrollY; chapter(y); if (!film) return;
    if (reduced) { const ks = film.keys.filter((k) => STILL[k.at[0]] === k.at[1]); let b = ks[0]; for (const k of ks) { const s = $('#' + k.at[0]); if (y >= top(s) - innerHeight * .3) b = k; } film.still(b.y); hoist(y); } else { film.active(inView(y)); film.seek(y); }
  }
  function loop() { requestAnimationFrame(loop); hoist(film && !reduced ? film.pos : scrollY); }
  let rz, lw = innerWidth, lh = innerHeight; const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (film) { film.layout(resolve); onScroll(); } chapter(scrollY); }, 120); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 140) return; lw = innerWidth; lh = innerHeight; relayout(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); if (film) film.layout(resolve); chapter(scrollY); }).observe($('main'));
  const fallback = () => { html.classList.add('flat'); $$('[data-fx]').forEach((e) => { e.style.clipPath = ''; }); $$('.pin').forEach((e) => { e.style.transform = ''; e.classList.remove('on'); }); measure(); };
  async function begin() {
    const probe = document.createElement('canvas').getContext('webgl2'), save = navigator.connection && navigator.connection.saveData;
    if (!probe || save || (navigator.deviceMemory || 8) < 2 || /[?&]flat\b/.test(location.search)) return fallback();
    const lose = probe.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
    try {
      const mod = await import(new URL('assets/dhow.js?v=20261225a', document.baseURI)); await Promise.race([Promise.all([document.fonts.load('700 40px "Handjet"', 'abc'), document.fonts.ready]), new Promise((r) => setTimeout(r, 2000))]);
      film = mod.createDhow(canvas, { dir: isAr() ? -1 : 1, lite: innerWidth < 800 || matchMedia('(pointer: coarse)').matches, reduced });
      measure(); film.layout(resolve); await film.warm();
      canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); film.active(false); film = null; html.classList.remove('live'); fallback(); });
      film.seek(scrollY, true); html.classList.add('live'); measure(); window.__loom = film; if (!reduced) film.start(); onScroll();
    } catch (e) { console.warn('3D unavailable', e); film = null; fallback(); }
  }
  measure(); chapter(scrollY); loop();
  if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 500 }); else setTimeout(begin, 60);

  const slug = $('#claimSlug'); slug.addEventListener('input', () => { if (film) { film.writeName(slug.value.replace(/-+$/, '')); if (reduced) onScroll(); } });
  APX.onLang(() => { if (film) film.setDir(isAr() ? -1 : 1); holds.forEach((p) => p.els.forEach((e) => { e.q = -1; })); relayout(); });
})();
