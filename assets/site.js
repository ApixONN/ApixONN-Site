/* ApixONN marketing site — interactions + EN/AR i18n.
   English lives in the HTML (renders without JS); Arabic swaps in from AR. */
(() => {
  'use strict';

  const CONFIG = {
    tenantDomain: 'dev.apixonn.com',   // the real, working workspace domain (functional)
    displayDomain: 'apixonn.com',      // what we SHOW publicly - the .dev stays internal
    api: 'https://ops.dev.apixonn.com/api/v1',
  };
  window.APX = CONFIG;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ------------------------------------------------------------------ */
  /* Arabic dictionary                                                   */
  /* ------------------------------------------------------------------ */
  const AR = {
    'skip': 'انتقل إلى ما يقدّمه النظام',
    'nav.mod': 'ماذا يقدّم',
    'nav.pricing': 'الأسعار',
    'nav.docs': 'الأدلة',
    'nav.menu': 'القائمة',
    'nav.close': 'إغلاق',
    'nav.how': 'تتبّع ساعة عمل',
    'nav.gulf': 'لأهل الخليج',
    'cta.demo': 'احجز عرضًا',
    'cta.trialShort': 'ابدأ التجربة المجانية',
    'cta.trial': 'ابدأ تجربة مجانية ١٤ يومًا',
    'ch.1': 'القماش',
    'ch.2': 'خيوط سائبة',
    'ch.3': 'ساعة عمل',
    'ch.4': 'فوق وتحت',
    'ch.5': 'الصورة',
    'ch.6': 'دفتر العيّنات',
    'ch.7': 'الخليج',
    'ch.8': 'الأسعار',
    'ch.9': 'اسمك',
    'hero.h1': 'منسوج،<br>لا مُرقَّع.',
    'hero.sub': 'يدير ApixONN ERP المالية والأفراد والمشاريع والمخزون والعقارات والمبيعات في نظام واحد. يحدث الأمر مرة واحدة، فيعرف به كل قسم يعنيه.',
    'hero.fine': 'دون بطاقة ائتمان. بالعربية والإنجليزية. صُنع في قطر.',
    'hero.cue': 'مرّر لتتبع خيطًا',
    'l.1': 'تطبيق الرواتب',
    'l.2': 'جدول الموظفين',
    'l.3': 'برنامج المحاسبة',
    'l.4': 'أداة تسجيل الدوام',
    'l.5': 'موافقات بالبريد',
    'l.6': 'متابعة المشاريع',
    'l.7': 'الإيجارات في Excel',
    'l.8': 'جدول المخزون',
    'l.h': 'ثماني أدوات تصنع عقدة محكمة.',
    'l.p': 'كل أداة منها جيدة وحدها. المشكلة فيما بينها، حيث يُصدَّر الرقم ويُعاد إدخاله ويُرسَل، حتى لا تتفق نسختان.',
    's.h': 'والآن، شُدّ الخيوط.',
    's.p': 'دخول واحد، وقاعدة بيانات واحدة، ودفاتر واحدة. كل الأقسام مشدودة على النول نفسه، فما يمرّ بأحدها يمرّ بها جميعًا.',
    'sh.h': 'مرِّر ساعة عمل واحدة.',
    'sh.p': 'الخيط الأزرق ساعة عمل. اتبعه عبر ستة أقسام. الشاشات من النظام الحقيقي، أما الشركة التي فيها فمن خيالنا.',
    'st1.m': 'الأفراد',
    'st1.h': 'مريم تسجّل أسبوعها.',
    'st1.p': 'أربعون ساعة على مشروع «أتمتة المطالبات»، تسعٌ منها يوم الأحد. تُدخلها بنفسها من الهاتف أو المكتب.',
    'st2.m': 'الموافقات',
    'st2.h': 'مديرها يعتمده.',
    'st2.p': 'تسير الموافقات في المسار الذي ترسمه أنت. لا أحد يعتمد طلبه بنفسه، وإذا غاب المسؤول ناب عنه من فوّضه.',
    'st3.m': 'المشاريع',
    'st3.h': 'المشروع يشعر به.',
    'st3.p': 'تصل ساعاتها إلى المشروع بتكلفتها الفعلية. المفوتر والمحصَّل والمصروف والمتبقي في صفحة واحدة، مع تنبيه إن تأخر العميل في السداد.',
    'st4.m': 'المبيعات',
    'st4.h': 'العميل يستلم فاتورته.',
    'st4.p': 'تنتقل الساعات المعتمدة إلى الفاتورة مباشرة. وما فُوتر منها يُعلَّم، فلا يُحاسَب عليه العميل مرتين.',
    'st5.m': 'الرواتب',
    'st5.h': 'مريم تستلم راتبها.',
    'st5.p': 'قسيمة أكتوبر: الراتب والسكن والنقل وإحدى عشرة ساعة إضافية، جاهزة للتنزيل بصيغة PDF.',
    'st6.m': 'المالية',
    'st6.h': 'والدفاتر تعرف مسبقًا.',
    'st6.p': 'رواتب أكتوبر تُرحِّل قيدها بنفسها: <bdi>936,097.68</bdi> ر.ق عمالة مشاريع، و<bdi>1,067,298.49</bdi> ر.ق رواتب. الساعات المعتمدة هي التي قسّمتها، ولم يكتبها أحد.',
    'd.h': 'خيط فوق، وخيط تحت.',
    'd.p': 'هذا هو النسيج، وهذه هي المحاسبة أيضًا. كل قيد يمرّ فوق حساب وتحت آخر، مدينًا ودائنًا، ولا يُرحَّل حتى يتساويا.',
    'd.dr': 'مدين',
    'd.cr': 'دائن',
    'd.en': 'قيدك',
    'p.h': 'ابتعد قليلًا، تَرَ الدفاتر صورة.',
    'p.p': 'سبعة أشهر من شركتنا التجريبية. كلّف أبريل ومايو أكثر مما أدخلا، ثم انقلب الحال في يونيو. وهذا خبر تريده في يونيو، لا في يناير.',
    'p.b': 'افتح قائمة الدخل',
    'p.k1': 'المفوتر',
    'p.k2': 'التكلفة',
    'p.cap': 'الشركة التجريبية، مليون ريال قطري، من أبريل إلى أكتوبر ٢٠٢٦',
    'mod.h': 'دفتر العيّنات',
    'mod.p': 'ثماني قطع من نول واحد. شغّل ما تحتاجه منها، فهي متناسقة أصلًا.',
    'mod.guide': 'اقرأ الدليل',
    'm0.h': 'المالية',
    'm0.p': 'محاسبة حقيقية بالقيد المزدوج: الذمم الدائنة والمدينة، والتسويات البنكية، والموازنات، والأصول الثابتة، والضريبة، وقوائم تطابق الدفتر دائمًا.',
    'm1.h': 'الأفراد والرواتب',
    'm1.p': 'العقود والدرجات والإجازات والحضور تغذّي رواتب تراعي الأنظمة، مع السلف ونهاية الخدمة وملفات البنوك.',
    'm2.h': 'المشاريع',
    'm2.p': 'المراحل والمعالم والمخاطر والموازنات وتوزيع الموارد: من المشغول، ومن المتفرغ، وكم يربح كل مشروع.',
    'm3.h': 'المشتريات والمخزون',
    'm3.p': 'الموردون وأوامر الشراء والاستلام والصرف والمستودعات. وكل حركة مقوَّمة في الدفتر.',
    'm4.h': 'العقارات',
    'm4.p': 'المباني والوحدات والعقود والتأمينات والشيكات الآجلة والصيانة وكشوف الملّاك.',
    'm5.h': 'العملاء والمبيعات',
    'm5.p': 'العملاء المحتملون والفرص وعروض الأسعار ونطاقات العمل التي تتفرع منها المشاريع والفواتير.',
    'm6.h': 'الموافقات',
    'm6.p': 'مسارات متعددة الخطوات مع التفويض، للإجازات والمصروفات والدوام والفواتير وكل ما يحتاج توقيعًا.',
    'm7.h': 'التقارير',
    'm7.p': 'تقارير المالية والرواتب والمشاريع والأفراد، حسب الشركة أو الفرع أو المشروع أو مركز التكلفة، مطابقة للدفتر.',
    'po.h': 'موظفوك يجدون الجواب بأنفسهم.',
    'po.p': 'أرصدة الإجازات وقسائم الرواتب والطلبات والدوام والمستندات، على أي هاتف لديهم. ويستعيد قسم الموارد البشرية وقته.',
    'po.a': 'دليل بوابة الموظف',
    'gu.h': 'يُقرأ من الجهتين.',
    'gu.p': 'يمضي المكّوك من اليمين إلى اليسار ثم يعود. وكذلك ApixONN: بنيناه في قطر، بالعربية والإنجليزية منذ الشاشة الأولى، لشركات تعمل بهما معًا.',
    'g0.h': 'لغتان',
    'g0.p': 'العربية والإنجليزية في القوائم والجداول والنماذج والتقارير، وكل شخص يختار لغته.',
    'g1.h': 'أي عملة',
    'g1.p': 'أصدر فاتورتك بالدولار واقرأ تقريرك بالريال. الأسعار محددة بالتاريخ، وكل مستند يُحوَّل عنك.',
    'g2.h': 'رواتب حسب البلد',
    'g2.p': 'تُحسب الضريبة والتأمينات لكل موظف وفق أنظمة البلد الذي يتقاضى راتبه فيه.',
    'g3.h': 'نهاية الخدمة',
    'g3.p': 'المكافأة والتسوية النهائية محسوبتان من سجل الخدمة.',
    'g4.h': 'ملفات البنوك',
    'g4.p': 'اعتمد الرواتب، ثم نزّل ملف الدفع.',
    'g5.h': 'عدة شركات',
    'g5.p': 'لكل شركة عملتها وحساباتها وهويتها، في مساحة عمل واحدة.',
    'ct.h': 'عُقَد لا تنحلّ.',
    'c0.h': 'ما رُحِّل لا يُعدَّل',
    'c0.p': 'لا يمكن تغيير قيد مُرحَّل. يُصحَّح الخطأ بقيد ثانٍ مرتبط بالأول، ويمكن لأي مراجع تتبّعه.',
    'c1.h': 'وما أُقفل بقي مُقفلًا',
    'c1.p': 'أقفل الشهر، فلا يتسلل إليه شيء بعد ذلك.',
    'c2.h': 'شخصان دائمًا',
    'c2.p': 'من يطلب لا يكون هو من يوافق.',
    'c3.h': 'ولكل شيء اسم',
    'c3.p': 'من أنشأ وعدّل ووافق وحذف، ومتى.',
    'pr.h': 'السعر مكتوب على البطاقة.',
    'pr.p': 'تشمل كل باقة عددًا من المستخدمين، وأضف غيرهم متى شئت. لا رسوم للمنصة، والتجربة لمدة ١٤ يومًا تشمل كل شيء.',
    'pr.monthly': 'شهري',
    'pr.yearly': 'سنوي',
    'pr.pop': 'الأكثر طلبًا',
    'pr.mo': '/شهر',
    'pr.incl': 'تشمل',
    'pr.users': 'مستخدمين',
    'pr.extra': 'لكل مستخدم إضافي',
    'pr.starter.d': 'لفرق صغيرة تنظّم موظفيها ودوامها.',
    'pr.starter.0': 'الأفراد والإجازات والحضور',
    'pr.starter.1': 'سجلات الدوام والموافقات',
    'pr.starter.2': 'بوابة الموظف',
    'pr.starter.3': 'فواتير ومصروفات أساسية',
    'pr.professional.d': 'لفرق الخدمات التي تدير عملاء ومشاريع.',
    'pr.professional.0': 'كل ما في Starter',
    'pr.professional.1': 'المشاريع والموارد والطلب عليها',
    'pr.professional.2': 'تكلفة التفرغ ونسبة الإشغال',
    'pr.professional.3': 'مالية كاملة: الذمم والدفتر والموازنات',
    'pr.professional.4': 'محرك موافقات متعدد المستويات',
    'pr.business.d': 'لشركات تدير رواتبها ومخزونها داخليًا.',
    'pr.business.0': 'كل ما في Professional',
    'pr.business.1': 'رواتب تراعي الأنظمة',
    'pr.business.2': 'المخزون والمشتريات',
    'pr.business.3': 'عدة شركات وعملات',
    'pr.business.4': 'أدوار متقدمة وسياسات بيانات',
    'pr.enterprise.d': 'لمجموعات تحتاج حوكمة أو دخولًا موحدًا أو استضافة ذاتية.',
    'pr.talk': 'لنتحدث',
    'pr.enterprise.s': 'أسعار للأعداد الكبيرة، وكيانات بلا حد',
    'pr.enterprise.0': 'كل ما في Business',
    'pr.enterprise.1': 'شركات وكيانات بلا حد',
    'pr.enterprise.2': 'دخول موحد SSO / SAML وتصدير سجل التدقيق',
    'pr.enterprise.3': 'استضافة ذاتية أو سحابة خاصة',
    'pr.contact': 'تواصل مع المبيعات',
    'pr.note': 'لا بطاقة ائتمان للتجربة. ألغِ متى شئت.',
    'pr.cmp': 'قارن مع Odoo وDynamics وNetSuite',
    'fq.h': 'أسئلة في محلّها',
    'q0.q': 'ماذا يحدث عندما أبدأ التجربة المجانية؟',
    'q0.a': 'تختار عنوانًا، مثل <bdi dir="ltr">acme.<span data-domain>apixonn.com</span></bdi>، فنرسل إليك رابطًا بالبريد. افتحه للتأكيد، فتُنشأ مساحة عملك الخاصة وفيها كل الوحدات لمدة ١٤ يومًا. أنت المسؤول عنها، ولا نطلب بطاقة ائتمان.',
    'q1.q': 'وماذا بعد انتهاء الأيام الأربعة عشر؟',
    'q1.a': 'اختر باقة لتكمل. وإن لم تفعل، تصبح المساحة للقراءة فقط. لا يُحذف شيء، ويمكنك الاشتراك لاحقًا والمتابعة من حيث توقفت.',
    'q2.q': 'هل يعمل بالعربية كاملًا حقًا؟',
    'q2.a': 'نعم. ينتقل كل مستخدم بين العربية والإنجليزية متى شاء، وتنقلب الواجهة كلها من اليمين إلى اليسار: القوائم والجداول والنماذج والتقارير.',
    'q3.q': 'هل يمكنني إدارة أكثر من شركة؟',
    'q3.a': 'نعم. تضم المساحة الواحدة عدة شركات وفروع، لكل منها عملتها ودليل حساباتها وهويتها. وتبقى بيانات كل شركة منفصلة، وينتقل المستخدم بين الشركات المصرّح له بها بنقرة.',
    'q4.q': 'ما العملات المدعومة؟',
    'q4.a': 'الريال القطري والسعودي والدرهم الإماراتي والدينار الكويتي والبحريني والأردني والريال العماني والجنيه المصري والدولار واليورو والإسترليني وغيرها. تحدد أسعار الصرف بالتاريخ، فتُحوَّل المستندات الأجنبية وتظهر التقارير بعملة شركتك.',
    'q5.q': 'هل يمكننا الانتقال من جداول أو من نظام آخر؟',
    'q5.a': 'نعم. ابدأ بالأرصدة الافتتاحية وقائمة الموظفين، ثم أدخل السجل السابق على مراحل. احجز عرضًا وسنرسم خطة النقل مع فريقك.',
    'q6.q': 'هل بياناتنا آمنة؟',
    'q6.a': 'كل مساحة عمل معزولة، والصلاحيات حسب الدور، والإجراءات الحساسة تُحفظ في سجل تدقيق. ويمكن لعملاء Enterprise اختيار سحابة خاصة أو استضافة النظام لديهم.',
    'q7.q': 'أين أتعلم كيف يعمل كل شيء؟',
    'q7.a': 'في <a href="https://docs.dev.apixonn.com/">الأدلة</a>: شرح خطوة بخطوة لكل شاشة، دون تسجيل دخول. وتفاصيل الباقات كاملة في <a href="compare.html">صفحة المقارنة</a>.',
    'cl.h': 'انسج اسمك على القماش.',
    'cl.l': 'عنوان مساحة عملك',
    'cl.b': 'ابدأ مجانًا',
    'cl.f': '١٤ يومًا، بكل الوحدات، دون بطاقة ائتمان. نرسل إليك رابطًا بالبريد، وتُنشأ مساحتك حين تفتحه. أو <a href="#demo" data-open-demo>احجز عرضًا</a>.',
    'dl.sep': 'منتج آخر منّا، مستقل تمامًا',
    'dl.h2': 'إجابات من مستنداتك، ومعها الصفحة التي تثبتها.',
    'dl.sub': 'يقرأ دليل كتيباتك وعقودك وجداولك ورسائلك، ويجيب عن أسئلتك بعربية أو إنجليزية واضحة، مع ذكر الصفحة بالتحديد دائمًا.',
    'dl.f1': 'يذكر الصفحة بالتحديد',
    'dl.f1s': 'كل إجابة مرتبطة بمصدرها.',
    'dl.f2': 'عربي وإنجليزي',
    'dl.f2s': 'اسأل بأيهما يأتك الجواب به.',
    'dl.f3': 'يحترم الصلاحيات',
    'dl.f3s': 'لا يرى أحد إجابة من ملف لا يحق له فتحه.',
    'dl.f4': 'الويب وواتساب',
    'dl.f4s': 'اسأل من المتصفح أو أرسل رسالة.',
    'dl.note': 'دليل منتج قائم بذاته، يعمل وحده ومع أي مستندات.',
    'dl.cta': 'اطلب الوصول إلى دليل',
    'dl.mail': 'اطرح سؤالًا',
    'dl.demo': 'محادثة توضيحية',
    'ft.tag': 'نظام واحد للشركة كلها. صُنع في قطر للخليج.',
    'ft.product': 'ApixONN ERP',
    'ft.cmp': 'المقارنة الكاملة',
    'ft.all': 'كل الأدلة',
    'ft.cp': 'لوحة الشركة',
    'ft.ewp': 'بوابة الموظف',
    'ft.wf': 'سير العمل والموافقات',
    'ft.contact': 'تواصل',
    'ft.qatar': 'الدوحة، قطر',
    'ft.privacy': 'سياسة الخصوصية',
    'ft.other': 'منتج مستقل',
    'ft.copy': '© ٢٠٢٦ ApixONN. جميع الحقوق محفوظة.',
    'z.logged': 'بوابة الموظف وفيها أسبوع من الساعات المعتمدة',
    'z.approved': 'سجلات الدوام الأسبوعية لـ٦٢ موظفًا وحالة اعتمادها',
    'z.costed': 'ماليات مشروع: الإيرادات والمحصَّل والتكلفة والهامش',
    'z.billed': 'فواتير عميل واحد، المدفوع منها والمتأخر',
    'z.paid': 'قسيمة راتب مريم لشهر أكتوبر وفيها العمل الإضافي',
    'z.posted': 'قيد رواتب أكتوبر: المدين يساوي الدائن',
    'z.p-req': 'أرصدة الإجازات والطلبات على الهاتف',
    'z.p-slip': 'قسائم الرواتب على الهاتف',
    'm.hr': 'الأفراد والرواتب',
    'm.fin': 'المالية',
    'm.proj': 'المشاريع',
    'm.prop': 'العقارات',
    'm.inv': 'المخزون',
    'm.wf': 'الموافقات',
    'dm.close': 'إغلاق',
    'dm.company': 'الشركة',
    'dm.date': 'التاريخ المفضل',
    'dm.email': 'البريد الإلكتروني للعمل',
    'dm.h': 'احجز عرضًا توضيحيًا',
    'dm.interest': 'على ماذا نركّز؟',
    'dm.legal': 'بإرسال النموذج، فإنك توافق على <a href="privacy.html">سياسة الخصوصية</a>.',
    'dm.msg': 'هل هناك ما يجب أن نعرفه؟',
    'dm.name': 'الاسم الكامل',
    'dm.okH': 'تم استلام طلبك',
    'dm.okP': 'شكرًا لك، سنتواصل معك خلال يوم عمل واحد لتحديد موعد.',
    'dm.opt': '(اختياري)',
    'dm.phone': 'الهاتف',
    'dm.product': 'أي منتج؟',
    'dm.size': 'حجم الشركة',
    'dm.sub': '٣٠ دقيقة مع فريقنا، على إجراءات عملك. نرد خلال يوم عمل واحد.',
    'dm.submit': 'اطلب العرض',
  };

  const MSG = {
    en: {
      required: 'This field is required.', email: 'Enter a valid email address.', sending: 'Sending…',
      network: 'We couldn’t reach our servers. Please try again, or email us at info@apixonn.com.',
      server: 'Something went wrong on our side. Please try again, or email us at info@apixonn.com.',
      rate: 'Too many attempts. Please wait a few minutes and try again.',
    },
    ar: {
      required: 'هذا الحقل مطلوب.', email: 'أدخل بريدًا إلكترونيًا صحيحًا.', sending: 'جارٍ الإرسال…',
      network: 'تعذّر الوصول إلى خوادمنا. حاول مرة أخرى، أو راسلنا على info@apixonn.com.',
      server: 'حدث خطأ من جهتنا. حاول مرة أخرى، أو راسلنا على info@apixonn.com.',
      rate: 'محاولات كثيرة. انتظر بضع دقائق ثم حاول مجددًا.',
    },
  };

  /* ------------------------------------------------------------------ */
  /* i18n engine                                                         */
  /* ------------------------------------------------------------------ */
  let lang = 'en';
  const listeners = [];
  window.APX.onLang = (fn) => listeners.push(fn);
  window.APX.lang = () => lang;
  window.APX.msg = (k) => (MSG[lang] && MSG[lang][k]) || MSG.en[k] || k;

  function applyLang(next, extraDict) {
    lang = next === 'ar' ? 'ar' : 'en';
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const dict = Object.assign({}, AR, extraDict || window.APX.extraAR || {});
    $$('[data-i18n]').forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const key = el.getAttribute('data-i18n');
      el.innerHTML = lang === 'ar' && dict[key] != null ? dict[key] : el.dataset.en;
    });
    $$('[data-i18n-ph]').forEach((el) => {
      if (el.dataset.enPh === undefined) el.dataset.enPh = el.getAttribute('placeholder') || '';
      const key = el.getAttribute('data-i18n-ph');
      el.setAttribute('placeholder', lang === 'ar' && dict[key] != null ? dict[key] : el.dataset.enPh);
    });
    [['alt', 'alt'], ['aria', 'aria-label']].forEach(([d, attr]) => $$(`[data-i18n-${d}]`).forEach((el) => {
      const store = `en${d}`;
      if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || '';
      const v = dict[el.getAttribute(`data-i18n-${d}`)];
      el.setAttribute(attr, lang === 'ar' && v != null ? v : el.dataset[store]);
    }));
    const other = lang === 'ar' ? 'en' : 'ar';
    $$('[data-lang-switch]').forEach((b) => {
      b.textContent = other === 'ar' ? 'عربي' : 'English';
      b.setAttribute('lang', other);
      b.setAttribute('aria-label', other === 'ar' ? 'التبديل إلى العربية' : 'Switch to English');
    });
    try { localStorage.setItem('apx_lang', lang); } catch (e) { /* storage unavailable */ }
    listeners.forEach((fn) => fn(lang));
  }
  window.APX.applyLang = applyLang;

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-lang-switch]')) applyLang(lang === 'ar' ? 'en' : 'ar');
  });

  /* The public domain shown in [data-domain] spans is now hard-coded in the HTML
     (apixonn.com); no JS overwrite, so a stale cached script can never revert it. */

  /* ------------------------------------------------------------------ */
  /* nav                                                                 */
  /* ------------------------------------------------------------------ */
  const nav = $('#nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  const mm = $('#mm');
  const burger = $('[data-menu-open]');
  function setMenu(open) {
    if (!mm) return;
    mm.classList.toggle('open', open);
    mm.setAttribute('aria-hidden', String(!open));
    if (burger) burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-menu-open]')) setMenu(true);
    else if (e.target.closest('[data-menu-close]') || e.target.closest('[data-menu-link]')) setMenu(false);
  });

  /* ------------------------------------------------------------------ */
  /* pricing: monthly/yearly toggle + live plans from OPS                */
  /* ------------------------------------------------------------------ */
  const billIsYearly = () => {
    const y = $('[data-bill="yearly"]');
    return !!y && y.getAttribute('aria-pressed') === 'true';
  };
  // Swap every price span (amount + extra-seat) to the active period.
  const applyBill = () => {
    const yearly = billIsYearly();
    $$('.plans [data-m]').forEach((el) => { el.textContent = yearly ? el.dataset.y : el.dataset.m; });
  };
  $$('[data-bill]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-bill]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    applyBill();
  }));

  /* Hydrate the price cards from the live OPS plans, so a re-price in the
     console (Billing / Pricing Studio) flows straight to the site with no
     redeploy. The HTML already carries the current numbers, so a failed or
     blocked fetch just leaves the correct static prices in place. Enterprise
     stays "Let's talk". Annual = −20%, matching the toggle badge. */
  (function hydratePlans() {
    const YEARLY = 0.8;
    const money = (n) => String(Math.round(n));
    fetch(`${CONFIG.api}/public/plans`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((body) => {
        ((body && body.data) || []).forEach((p) => {
          if (p.code === 'enterprise') return;
          const card = $(`.plans [data-plan="${p.code}"]`);
          if (!card) return;
          const amt = card.querySelector('.amt');
          if (amt && p.base_price != null) { amt.dataset.m = money(p.base_price); amt.dataset.y = money(p.base_price * YEARLY); }
          const seats = card.querySelector('[data-seats]');
          if (seats && p.base_seats != null) seats.textContent = String(p.base_seats);
          const xseat = card.querySelector('.xseat');
          if (xseat && p.seat_price != null) { xseat.dataset.m = money(p.seat_price); xseat.dataset.y = money(p.seat_price * YEARLY); }
        });
        applyBill();
      })
      .catch(() => { /* keep the static HTML prices */ });
  })();

  /* ------------------------------------------------------------------ */
  /* FAQ                                                                 */
  /* ------------------------------------------------------------------ */
  $$('.qa button').forEach((btn) => btn.addEventListener('click', () => {
    const qa = btn.closest('.qa');
    const open = !qa.classList.contains('open');
    $$('.qa.open').forEach((o) => { if (o !== qa) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); } });
    qa.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }));

  /* ------------------------------------------------------------------ */
  /* Dalil demo chat (its own product, its own language toggle)          */
  /* ------------------------------------------------------------------ */
  const DL = {
    en: [
      { q: 'How many days of annual leave do new hires get?', a: 'New employees accrue <span class="lit">2.5 days per month</span> of annual leave, starting after the 3-month probation.', c: 'Employee Handbook · p.12' },
      { q: 'What’s the notice period in the Gulf Cables contract?', a: 'Either party may end the agreement with <span class="lit">60 days’ written notice</span>.', c: 'Supply Agreement — Gulf Cables · §14.2 · p.9' },
    ],
    ar: [
      { q: 'كم يوم إجازة سنوية يحصل عليه الموظف الجديد؟', a: 'يستحق الموظف الجديد <span class="lit">٢٫٥ يوم عن كل شهر</span> من الإجازة السنوية، بعد انتهاء فترة التجربة (٣ أشهر).', c: 'دليل الموظف · ص ١٢' },
      { q: 'ما مدة الإشعار في عقد Gulf Cables؟', a: 'يحق لأي من الطرفين إنهاء الاتفاقية بإشعار كتابي مدته <span class="lit">٦٠ يومًا</span>.', c: 'اتفاقية التوريد — Gulf Cables · البند ١٤٫٢ · ص ٩' },
    ],
  };
  const dlBox = $('#dlmsgs');
  let dlLang = 'en', dlRun = 0, dlVisible = false;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const citeIcon = '<svg viewBox="0 0 12 14" fill="currentColor"><path d="M2 0h6l4 4v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2Zm6 1v3h3"/></svg>';
  async function playDalil() {
    if (!dlBox) return;
    const run = ++dlRun;
    dlBox.dir = dlLang === 'ar' ? 'rtl' : 'ltr';
    dlBox.innerHTML = '';
    const script = DL[dlLang];
    if (reduced) {
      dlBox.innerHTML = script.map((s) => `<div class="bub q">${s.q}</div><div class="bub a">${s.a}<br><span class="cite">${citeIcon}${s.c}</span></div>`).join('');
      return;
    }
    for (const s of script) {
      if (run !== dlRun) return;
      dlBox.insertAdjacentHTML('beforeend', `<div class="bub q" style="animation:fadein .4s">${s.q}</div>`);
      await wait(500);
      if (run !== dlRun) return;
      dlBox.insertAdjacentHTML('beforeend', '<div class="bub a typing"><i></i><i></i><i></i></div>');
      await wait(1300);
      if (run !== dlRun) return;
      dlBox.lastElementChild.remove();
      dlBox.insertAdjacentHTML('beforeend', `<div class="bub a" style="animation:fadein .5s">${s.a}<br><span class="cite">${citeIcon}${s.c}</span></div>`);
      await wait(2600);
    }
    await wait(3500);
    if (run === dlRun && dlVisible) playDalil();
  }
  $$('[data-dl]').forEach((b) => b.addEventListener('click', () => {
    dlLang = b.dataset.dl;
    $$('[data-dl]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    playDalil();
  }));
  if (dlBox && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      const was = dlVisible;
      dlVisible = en.isIntersecting;
      if (dlVisible && !was) playDalil();
    }, { threshold: 0.3 }).observe(dlBox);
  } else if (dlBox) { dlVisible = true; playDalil(); }

  /* ------------------------------------------------------------------ */
  /* demo request modal                                                  */
  /* ------------------------------------------------------------------ */
  const modal = $('#demo');
  let lastFocus = null;
  function syncProduct() {
    if (!modal) return;
    const p = (modal.querySelector('input[name="product"]:checked') || {}).value;
    const erp = modal.querySelector('[data-erp-only]');
    if (erp) erp.hidden = p === 'dalil';
  }
  function openDemo(product) {
    if (!modal) return;
    lastFocus = document.activeElement;
    const form = $('#demoForm'), ok = $('#demoOk');
    if (form && ok && !ok.hidden) { form.hidden = false; ok.hidden = true; form.reset(); }
    if (product) {
      const r = modal.querySelector(`input[name="product"][value="${product}"]`);
      if (r) r.checked = true;
    }
    syncProduct();
    setMenu(false);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = $('#dName'); if (f) f.focus(); }, 60);
  }
  function closeDemo() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open-demo]');
    if (o) { e.preventDefault(); openDemo(o.dataset.product); return; }
    if (e.target.closest('[data-close]') || e.target === modal) closeDemo();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('open')) closeDemo();
    else if (mm && mm.classList.contains('open')) setMenu(false);
  });
  if (modal) {
    modal.addEventListener('change', (e) => { if (e.target.name === 'product') syncProduct(); });
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = $$('button, [href], input:not(.hp), select, textarea', modal).filter((x) => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }
  if (location.hash === '#demo') setTimeout(() => openDemo(), 300);

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  function fieldError(input, msg) {
    const f = input.closest('.field');
    if (!f) return;
    f.classList.toggle('err', !!msg);
    const m = f.querySelector('.msg');
    if (m) m.textContent = msg || '';
  }
  window.APX.fieldError = fieldError;

  /** POST JSON to the public API; resolves {ok,status,data}. */
  async function postJSON(path, body) {
    try {
      const res = await fetch(CONFIG.api + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      let data = null;
      try { data = await res.json(); } catch (e) { data = null; }
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      return { ok: false, status: 0, data: null };
    }
  }
  window.APX.postJSON = postJSON;

  const demoForm = $('#demoForm');
  if (demoForm) {
    demoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = demoForm.querySelector('.form-err');
      errBox.classList.remove('show');
      const fd = new FormData(demoForm);
      let bad = false;
      ['name', 'company'].forEach((n) => {
        const el = demoForm.elements[n];
        const v = String(fd.get(n) || '').trim();
        fieldError(el, v ? '' : window.APX.msg('required'));
        if (!v) bad = true;
      });
      const em = demoForm.elements.email;
      const ev = String(fd.get('email') || '').trim();
      const emErr = !ev ? window.APX.msg('required') : !emailOk(ev) ? window.APX.msg('email') : '';
      fieldError(em, emErr);
      if (emErr) bad = true;
      if (bad) { const first = demoForm.querySelector('.field.err .input'); if (first) first.focus(); return; }

      const btn = demoForm.querySelector('button[type="submit"]');
      const label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span><span>${window.APX.msg('sending')}</span>`;
      const product = fd.get('product') || 'erp';
      const payload = {
        product,
        name: String(fd.get('name')).trim(),
        email: ev,
        company: String(fd.get('company')).trim(),
        phone: String(fd.get('phone') || '').trim() || undefined,
        company_size: fd.get('company_size') || undefined,
        preferred_date: fd.get('preferred_date') || undefined,
        interests: product === 'erp' ? fd.getAll('interests') : [],
        message: String(fd.get('message') || '').trim() || undefined,
        language: lang,
        website: fd.get('website') || '',
      };
      const r = await postJSON('/public/demo-requests', payload);
      btn.disabled = false;
      btn.innerHTML = label;
      if (r.ok) {
        demoForm.hidden = true;
        $('#demoOk').hidden = false;
        return;
      }
      if (r.status === 422 && r.data && r.data.errors) {
        Object.entries(r.data.errors).forEach(([k, v]) => {
          const el = demoForm.elements[k];
          if (el && el.classList) fieldError(el, Array.isArray(v) ? v[0] : String(v));
        });
        return;
      }
      errBox.textContent = r.status === 429 ? window.APX.msg('rate') : r.status === 0 ? window.APX.msg('network') : window.APX.msg('server');
      errBox.classList.add('show');
    });
  }

  /* ------------------------------------------------------------------ */
  /* inline "claim your workspace"                                       */
  /* ------------------------------------------------------------------ */
  const claim = $('#claimForm');
  if (claim) {
    const inp = $('#claimSlug');
    inp.addEventListener('input', () => {
      const clean = inp.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+/, '').slice(0, 30);
      if (clean !== inp.value) inp.value = clean;
    });
    claim.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = inp.value.replace(/-+$/, '');
      location.href = 'start.html' + (s ? `?slug=${encodeURIComponent(s)}` : '');
    });
  }

  /* initial language: saved choice, else English */
  let saved = 'en';
  try { saved = localStorage.getItem('apx_lang') || 'en'; } catch (e) { /* ignore */ }
  if (saved === 'ar') applyLang('ar');
  else $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === 'en')));
  if (saved === 'ar' && dlBox) { dlLang = 'ar'; $$('[data-dl]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.dl === 'ar'))); }
})();
