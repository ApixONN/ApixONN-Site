/* The privacy page's Arabic, and which section is being read. The English is in privacy.html. */
(() => {
  'use strict';
  const APX = window.APX; APX.extraAR = {
  "pv.h1": "من نحن",
  "pv.t1": "ApixONN شركة برمجيات مقرّها قطر. لأي استفسار يخص الخصوصية، تواصل معنا على <a href=\"mailto:info@apixonn.com\" dir=\"ltr\">info@apixonn.com</a>.",
  "pv.h2": "ما الذي نجمعه",
  "pv.t20": "<b>بيانات الحساب</b> — اسمك وبريدك الإلكتروني.",
  "pv.t21": "<b>طلبات التجربة والعرض التوضيحي</b> — لنظام ApixONN: اسم شركتك، وعنوان مساحة العمل، ورقم الهاتف، والدولة، وحجم الفريق، والبيانات التي تضيفها إلى مساحة عملك.",
  "pv.t22": "<b>المستندات التي ترفعها</b> — الملفات التي تمنحها لـ«دليل» ليُجيب منها.",
  "pv.t23": "<b>الأسئلة والأجوبة</b> — الأسئلة المطروحة والأجوبة المقدَّمة.",
  "pv.t24": "<b>على واتساب</b> — رقم هاتفك، واسم ملفك على واتساب، ومحتوى رسائلك.",
  "pv.h3": "لماذا نجمعها",
  "pv.t3": "فقط لتقديم الخدمة التي اشتركت فيها — تشغيل مساحة عملك في ApixONN، والإجابة عن الأسئلة من مستنداتك الخاصة في «دليل»، والرد على طلب التجربة أو العرض التوضيحي. لا نستخدم مستنداتك لتدريب نماذج ذكاء اصطناعي عامة.",
  "pv.h4": "المشاركة",
  "pv.t4": "لا نبيع بياناتك. نشاركها فقط مع مزوّدي الخدمة اللازمين لتشغيلها: «<b>Meta</b>» لإيصال رسائل واتساب؛ ومزوّد <b>الاستضافة</b>؛ ومزوّدو <b>نماذج الذكاء الاصطناعي</b> عند استخدامهم لتوليد الإجابة.",
  "pv.h5": "التخزين والأمان",
  "pv.t5": "تُخزَّن بياناتك بشكل آمن، والوصول إليها مقصور على الأشخاص المخوَّلين الذين يحتاجونها لتشغيل الخدمة.",
  "pv.h6": "حقوقك",
  "pv.t6": "يمكنك طلب الاطّلاع على بياناتك أو حذفها في أي وقت عبر مراسلة <a href=\"mailto:info@apixonn.com\" dir=\"ltr\">info@apixonn.com</a>. ويمكن لمستخدمي واتساب أيضًا إرسال كلمة <b>«unlink»</b> في أي وقت للإيقاف وفصل الحساب.",
  "pv.skip": "انتقل إلى السياسة",
  "pv.eyebrow": "ApixONN و«دليل»",
  "pv.title": "سياسة الخصوصية",
  "pv.lead": "توضّح هذه السياسة ما الذي نجمعه ولماذا، والخيارات المتاحة لك. تشمل نظام ApixONN ومساعدنا الذكي «دليل»، بما في ذلك استخدام «دليل» عبر واتساب.",
  "pv.updated": "آخر تحديث: ٢٦ سبتمبر ٢٠٢٦",
  "pv.toc": "المحتويات"
};
  if (APX.lang() === 'ar') APX.applyLang('ar');
  const links = [...document.querySelectorAll('.toc a')], secs = links.map((a) => document.querySelector(a.hash));
  let picked = -1; /* a clicked entry stays marked until the reader scrolls on */
  const mark = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .3) k = i; }); if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) k = secs.length - 1; if (picked >= 0) k = picked; links.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  links.forEach((a, i) => a.addEventListener('click', () => { picked = i; mark(); }));
  ['wheel', 'touchmove', 'keydown'].forEach((e) => addEventListener(e, () => { picked = -1; }, { passive: true }));
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
})();
