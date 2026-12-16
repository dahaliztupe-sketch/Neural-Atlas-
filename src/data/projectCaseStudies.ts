/**
 * Case-study detail for projects: the decisions behind each build, what broke
 * while it was being built, and an honest line on what works today.
 *
 * Why this lives in code rather than in the Firestore CMS: the same reason the
 * screenshots do. These are build-time claims with a date stamp on them, and a
 * CMS record written before a deploy must not be able to blank them out.
 *
 * Rule for every entry: a claim here is either something that happened in this
 * repository's history or something visible in the running project. No invented
 * metrics, no traction, no "used by" numbers.
 */

export interface CaseDecision {
  titleEn: string;
  titleAr: string;
  choiceEn: string;
  choiceAr: string;
  whyEn: string;
  whyAr: string;
  tradeoffEn: string;
  tradeoffAr: string;
}

export interface CaseBreak {
  symptomEn: string;
  symptomAr: string;
  causeEn: string;
  causeAr: string;
  fixEn: string;
  fixAr: string;
  /** Where the fix can be read: the pull request, commit or file that carries it. */
  fixUrl?: string;
}

export interface ProjectCaseStudy {
  /** Last date the "works today" line was checked against the running project. */
  verified: string;
  worksEn: string;
  worksAr: string;
  notYetEn: string;
  notYetAr: string;
  runEn?: string;
  runAr?: string;
  decisions: CaseDecision[];
  breaks: CaseBreak[];
}

export const PROJECT_CASE_STUDIES: Record<string, ProjectCaseStudy> = {
  'neural-atlas': {
    verified: '2026-12-17',
    worksEn:
      'Every public page, the admin sign-in and the project records it reads from Firestore. The build you are reading is served from Cloudflare Pages.',
    worksAr:
      'كل الصفحات العامة، ودخول الأدمن، وسجلات المشاريع اللي بتتقرأ من Firestore. النسخة اللي بتقرأها دلوقتي شغالة على Cloudflare Pages.',
    notYetEn:
      'No automated browser tests: the checks are unit tests plus a manual pass on the deployed build. The admin panel has no draft state and no undo, so a save is live the moment it is clicked. Saving needs a connection.',
    notYetAr:
      'مفيش اختبارات متصفح آلية: اللي موجود اختبارات وحدة وكشف يدوي على النسخة المنشورة. لوحة الأدمن مفيهاش مسودة ولا تراجع، فالتحفيظ بيبقى لايف لحظة ما تدوس. والتحفيظ محتاج اتصال.',
    runEn:
      'npm install, then npm run dev. Browsing works with the committed config; signing in locally does not, because the key only accepts the deployed origins.',
    runAr:
      'npm install وبعدها npm run dev. التصفح شغال بالإعدادات الموجودة في الريبو؛ لكن تسجيل الدخول محلياً مش هيشتغل لأن المفتاح بيقبل نطاقات النشر بس.',
    decisions: [
      {
        titleEn: 'The lite Firestore SDK, not the full one',
        titleAr: 'نسخة Firestore الخفيفة بدل الكاملة',
        choiceEn: 'Every read goes through firebase/firestore/lite.',
        choiceAr: 'كل القراءات بتمر على firebase/firestore/lite.',
        whyEn:
          'This site only reads documents. It never uses realtime listeners, transactions or the long-polling transport, so the full SDK was shipping code nothing called — about 105 KB less JavaScript, gzipped, once it was gone.',
        whyAr:
          'الموقع بيقرأ مستندات بس. مش بيستخدم realtime listeners ولا transactions ولا الـlong-polling، فالنسخة الكاملة كانت بتحمّل كود مش مستخدم — حوالي 105 كيلوبايت جافاسكريبت أقل بعد ضغط gzip بعد ما اتشال.',
        tradeoffEn:
          'There are no live updates: the admin panel has to refresh itself after a write instead of watching a snapshot.',
        tradeoffAr:
          'مفيش تحديث لحظي: لوحة الأدمن بتعمل refresh بعد الكتابة بدل ما تراقب snapshot.',
      },
      {
        titleEn: 'Text in the CMS, screenshots in the build',
        titleAr: 'النص في الـCMS والصور في البناء',
        choiceEn: 'Project copy comes from Firestore; the captured screenshots are imported from the repository.',
        choiceAr: 'نص المشروع جاي من Firestore؛ الصور الملتقطة بتتورد من الريبو.',
        whyEn:
          'A CMS record saved before a deploy can silently blank or contradict the evidence next to it. The screenshots are facts about a build, so the build owns them.',
        whyAr:
          'سجل في الـCMS محفوظ قبل النشر ممكن يمسح الدليل اللي جنبه أو يناقضه. الصور حقيقة عن نسخة معيّنة، فالأفضل إن النسخة هي اللي تملكها.',
        tradeoffEn: 'Adding a screenshot means a commit, not a form field.',
        tradeoffAr: 'إضافة صورة معناها كوميت، مش خانة في فورم.',
      },
      {
        titleEn: 'The browser API key comes from the host',
        titleAr: 'مفتاح الـAPI بيجي من المنصة',
        choiceEn: 'The key is read from VITE_FIREBASE_API_KEY at build time and falls back to the committed config.',
        choiceAr: 'المفتاح بيتقرأ من VITE_FIREBASE_API_KEY وقت البناء، وبيرجع لملف الإعدادات لو المتغير مش موجود.',
        whyEn:
          'The key is public either way — every visitor downloads it — but keeping it out of the repository makes rotating or restricting it a settings change instead of a code change.',
        whyAr:
          'المفتاح عام في الحالتين — كل زائر بينزّله — بس إخراجه من الريبو بيخلي تغييره أو تقييده تغيير إعدادات مش تغيير كود.',
        tradeoffEn:
          'The fallback is the sharp edge: a build that is missing the variable does not fail, it silently ships the committed key. That has to be checked in the deploy, not assumed.',
        tradeoffAr:
          'الحافة الحادة هي الـfallback: بناء ناقص المتغير مابيفشلش، بيمشي بهدوء بالمفتاح اللي في الريبو. ده لازم يتفحص في النشر، مايتفترضش.',
      },
    ],
    breaks: [
      {
        symptomEn: 'Every route except the homepage returned 404 on Cloudflare Pages.',
        symptomAr: 'كل صفحة ما عدا الرئيسية كانت بترجع 404 على Cloudflare Pages.',
        causeEn:
          'The host had no history fallback, so a client route like /projects was looked up as a file and never reached the app.',
        causeAr:
          'المنصة مكانتش بتعمل fallback للمسارات، فمسار زي /projects كان بيتدور عليه كملف ومكانش بيوصل للتطبيق.',
        fixEn: 'Rewrites were added so the client routes render on the host (PR #66).',
        fixAr: 'اتضافت rewrites عشان مسارات العميل تشتغل على المنصة (PR #66).',
        fixUrl: 'https://github.com/dahaliztupe-sketch/abdalrahmanmostafa/pull/66',
      },
      {
        symptomEn: 'Admin sign-in with Google failed with "permission denied on the service".',
        symptomAr: 'دخول الأدمن بجوجل كان بيفشل بـ"permission denied on the service".',
        causeEn:
          'The key had a fixed list of allowed HTTP referrers that did not include the new host — and later, not the Firebase auth domain the sign-in popup loads from, which is a second origin entirely.',
        causeAr:
          'المفتاح كان له قائمة ثابتة بالـreferrers المسموحة مكانتش فيها المنصة الجديدة — وبعدين اتضح إن نطاق الـauth بتاع Firebase اللي البوب أب بيحمّل منه مش موجود كمان، وده أصل تاني خالص.',
        fixEn:
          'A new key restricted to the site origins plus the auth domain, limited to three APIs. The old key was left untouched.',
        fixAr:
          'مفتاح جديد متقيّد على نطاقات الموقع ونطاق الـauth، ومحدود بتلات APIs. المفتاح القديم ماتلمسش.',
        fixUrl: 'https://github.com/dahaliztupe-sketch/abdalrahmanmostafa/pull/71',
      },
    ],
  },

  wanasbrand: {
    verified: '2026-12-16',
    worksEn: 'The storefront, the collections pages and the cart flow render in Arabic RTL on a phone and on desktop.',
    worksAr: 'واجهة المتجر وصفحات المجموعات ومسار السلة شغالين بالعربي RTL على الموبايل والحاسب.',
    notYetEn: 'No payment provider is connected, so an order cannot actually be paid for online yet.',
    notYetAr: 'مفيش مزوّد دفع متوصل، فالطلب لسه مش بيتدفع أونلاين فعلاً.',
    decisions: [
      {
        titleEn: 'Arabic RTL first, not translated later',
        titleAr: 'العربي RTL من الأول، مش ترجمة بعدين',
        choiceEn: 'The layout is built RTL and the English side is the second case.',
        choiceAr: 'التصميم مبني RTL والإنجليزي هو الحالة التانية.',
        whyEn:
          'Mirroring an LTR layout afterwards leaves the cart, the filters and the product tables visibly wrong — the parts nobody re-checks.',
        whyAr:
          'عكس تصميم LTR بعدين بيسيب السلة والتصفية وجداول المنتجات غلط بشكل واضح — الأجزاء اللي محدش بيراجعها.',
        tradeoffEn: 'Every spacing and icon decision has to be reasoned about twice.',
        tradeoffAr: 'كل قرار مسافات أو أيقونة لازم يتفكر فيه مرتين.',
      },
    ],
    breaks: [
      {
        symptomEn: 'A guest could get past the per-order limit that the interface enforced.',
        symptomAr: 'الزائر كان يقدر يتخطى حد الطلب اللي الواجهة كانت بتفرضه.',
        causeEn: 'The limit was checked in the browser only, so the rule lived where the user controls it.',
        causeAr: 'الحد كان بيتفحص في المتصفح بس، يعني القاعدة كانت في مكان المستخدم بيتحكم فيه.',
        fixEn: 'The limit moved to the server-side path that writes the order.',
        fixAr: 'الحد انتقل للمسار اللي بيكتب الطلب على السيرفر.',
      },
    ],
  },

  'free-work': {
    verified: '2026-12-16',
    worksEn:
      'Publishing the places available tomorrow, applying and withdrawing, and the per-site attendance and shift record, with separate accounts for contractor, assistant, supervisor and admin.',
    worksAr:
      'نشر أماكن الشغل المتاحة بكرة، والتقديم والانسحاب، وسجل الحضور والوردية لكل موقع، بحسابات منفصلة للمقاول والمساعد والمشرف والأدمن.',
    notYetEn: 'It has not been used with real workers yet; the public link opens a demo with made-up data.',
    notYetAr: 'لسه ماستخدمش مع عمال حقيقيين؛ اللينك العام بيفتح نسخة تجريبية ببيانات وهمية.',
    decisions: [
      {
        titleEn: 'Four roles, not one admin account',
        titleAr: 'أربع أدوار، مش حساب أدمن واحد',
        choiceEn: 'Contractor, assistant, supervisor and admin each see a different slice of the same records.',
        choiceAr: 'المقاول والمساعد والمشرف والأدمن كل واحد بيشوف جزء مختلف من نفس السجلات.',
        whyEn:
          'A supervisor needs today\u2019s attendance; the contractor needs the month\u2019s money. Giving everyone the admin view is how wage data leaks.',
        whyAr:
          'المشرف محتاج حضور اليوم؛ المقاول محتاج فلوس الشهر. إن كل واحد ياخد شاشة الأدمن هو بالظبط اللي بيسرّب بيانات الأجور.',
        tradeoffEn: 'Every screen needs its own permission check, and a missed one is a leak rather than a glitch.',
        tradeoffAr: 'كل شاشة محتاجة فحص صلاحية خاص بيها، ولو واحدة فاتت دي تسريب مش عيب شكلي.',
      },
    ],
    breaks: [
      {
        symptomEn: 'Worker names were visible in places a role should not have seen them.',
        symptomAr: 'أسماء العمال كانت ظاهرة في أماكن المفروض دور معيّن مايشوفهاش.',
        causeEn: 'The screen filtered by role but the underlying list was not redacted before rendering.',
        causeAr: 'الشاشة كانت بتفلتر بالدور، بس القائمة الأصلية مكانتش بتتنضف قبل العرض.',
        fixEn: 'Names are redacted by role before the data reaches the component.',
        fixAr: 'الأسماء بتتشال حسب الدور قبل ما البيانات توصل للمكوّن.',
      },
    ],
  },

  'kalmeron-two': {
    verified: '2026-12-16',
    worksEn: 'The chat and the sign-in flow.',
    worksAr: 'الشات ومسار تسجيل الدخول.',
    notYetEn: 'Payments and the rest of the platform are not enabled; it is a prototype I am learning from.',
    notYetAr: 'الدفع وباقي المنصة مش مفعّلين؛ ده نموذج أولي بتعلم منه.',
    decisions: [
      {
        titleEn: 'Chat and auth before anything that looks finished',
        titleAr: 'الشات والدخول قبل أي حاجة شكلها مكتملة',
        choiceEn: 'The two flows that are hardest to fake were built first.',
        choiceAr: 'اتنين المسارات اللي أصعب حاجة تتظاهر بيهم هما اللي اتبنوا الأول.',
        whyEn: 'A landing page is easy; a conversation that persists and a session that survives a reload are the parts that teach the architecture.',
        whyAr: 'صفحة تعريفية سهلة؛ محادثة بتتحفظ وجلسة بتفضل بعد الريفريش هما اللي بيعلموك المعمارية.',
        tradeoffEn: 'The product looks unfinished to a visitor, which is why it is labelled a prototype.',
        tradeoffAr: 'المنتج بيبان غير مكتمل للزائر، وعشان كده متسمّي نموذج أولي.',
      },
    ],
    breaks: [],
  },

  'death-valley-os': {
    verified: '2026-12-16',
    worksEn: 'The Android source is public and builds in Android Studio.',
    worksAr: 'سورس الأندرويد متاح وبيتبني في Android Studio.',
    notYetEn: 'There is no store release and no public build to try; it is source only.',
    notYetAr: 'مفيش إصدار على المتجر ولا نسخة تتجرب؛ سورس بس.',
    decisions: [
      {
        titleEn: 'Kotlin and Compose for a single-player game',
        titleAr: 'Kotlin وCompose للعبة لاعب واحد',
        choiceEn: 'Native Android instead of a web wrapper.',
        choiceAr: 'أندرويد أصلي بدل غلاف ويب.',
        whyEn: 'The point of the project was to learn the platform\u2019s own tools, not to reuse what I already knew.',
        whyAr: 'هدف المشروع كان أتعلم أدوات المنصة نفسها، مش أعيد استخدام اللي أنا عارفه.',
        tradeoffEn: 'Nothing runs in a browser, so a visitor cannot try it without building it.',
        tradeoffAr: 'مفيش حاجة بتشتغل في المتصفح، فالزائر مايقدرش يجربها غير لو بناها.',
      },
    ],
    breaks: [],
  },
};
