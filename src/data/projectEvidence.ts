/**
 * Build-time evidence for projects: real captures of the running product.
 *
 * These live in code rather than in the Firestore CMS on purpose. The CMS holds
 * the written record of each project; screenshots are captured from the deployed
 * site and belong to the build, so a CMS record that predates them cannot blank
 * them out.
 *
 * Rule: every image here is an actual capture of the project running. Projects
 * with no public deployment get no image, and their page keeps the honest
 * "no public deployment" line instead.
 */

export interface ProjectEvidenceImage {
  src: string;
  altEn: string;
  altAr: string;
  captionEn?: string;
  captionAr?: string;
}

export interface ProjectEvidence {
  images: ProjectEvidenceImage[];
  /**
   * One line, in the owner's own words, on what actually runs today and what is
   * still open. Written from the work itself, not from the pitch: it lives in
   * code because it describes the build, and a CMS record edited months ago
   * should not be able to overwrite it with a smoother sentence.
   */
  stateEn?: string;
  stateAr?: string;
  /** Correct code host for the project, used when the CMS record is stale. */
  repoUrl?: string;
  /** Where the project actually runs, when the CMS record is stale or empty. */
  liveUrl?: string;
}

export const PROJECT_EVIDENCE: Record<string, ProjectEvidence> = {
  'neural-atlas': {
    images: [
      {
        src: '/projects/neural-atlas-home.webp',
        altEn: 'Neural Atlas homepage: headline, astrolabe navigation and the academic record strip',
        altAr: 'الصفحة الرئيسية لأطلس الشبكات العصبية: العنوان وشبكة التنقل وسجل المسار الأكاديمي',
        captionEn: 'Homepage, desktop',
        captionAr: 'الصفحة الرئيسية على الحاسب',
      },
      {
        src: '/projects/neural-atlas-projects.webp',
        altEn: 'Neural Atlas projects page with technology filters and the five project entries',
        altAr: 'صفحة المشاريع في أطلس الشبكات العصبية مع تصفية التقنيات والمشاريع الخمسة',
        captionEn: 'Projects page with filters',
        captionAr: 'صفحة المشاريع مع التصفية',
      },
    ],
    stateEn:
      'Runs: 7 published entries read from Firestore, full Arabic and English routing, and a 404 that is a real 404 on the new Cloudflare host. Still open: admin sign-in only works from the Netlify origin, because the Firebase browser key is pinned to a fixed list of referrers.',
    stateAr:
      'شغّال: 7 مدخلات منشورة بتُقرأ من Firestore، وواجهة عربي/إنجليزي كاملة، و404 حقيقي على هوست Cloudflare الجديد. لسه مفتوح: تسجيل دخول الأدمن بيعمل من دومين Netlify بس، لأن مفتاح Firebase مقيّد بقائمة أصول ثابتة.',
    repoUrl: 'https://github.com/dahaliztupe-sketch/Neural-Atlas-',
    liveUrl: 'https://neural-atlas-abdalrahman.netlify.app',
  },
  wanasbrand: {
    images: [
      {
        src: '/projects/wanasbrand-home.webp',
        altEn: 'WANASBRAND store template homepage with the atelier headline and collection imagery',
        altAr: 'الصفحة الرئيسية لقالب متجر واناس براند مع العنوان الرئيسي وصور المجموعة',
        captionEn: 'Store template homepage, desktop',
        captionAr: 'الصفحة الرئيسية لقالب المتجر على الحاسب',
      },
      {
        src: '/projects/wanasbrand-collections.webp',
        altEn: 'WANASBRAND collections page with category filters and product cards',
        altAr: 'صفحة المجموعات في قالب واناس براند مع تصفية الفئات وبطاقات المنتجات',
        captionEn: 'Collections page, desktop',
        captionAr: 'صفحة المجموعات على الحاسب',
      },
    ],
    stateEn:
      'Runs: a storefront template with collections, a cart and a delivery form. Still open: no real products, no payment and no customers, so it is a practice build rather than a running store.',
    stateAr:
      'شغّال: قالب متجر فيه مجموعات وسلة ونموذج توصيل. لسه مفتوح: مفيش منتجات حقيقية ولا دفع ولا عملاء، فهو تدريب مش متجر شغّال.',
  },
  'kalmeron-two': {
    images: [
      {
        src: '/projects/kalmeron-two-home.webp',
        altEn: 'Kalmeron-Two homepage in Arabic with the idea prompt field',
        altAr: 'الصفحة الرئيسية لكلميرون بالعربية مع حقل كتابة الفكرة',
        captionEn: 'Homepage, Arabic interface, desktop',
        captionAr: 'الصفحة الرئيسية بالعربية على الحاسب',
      },
    ],
    stateEn:
      'Runs: Arabic chat and Google sign-in in production. Still open: payments never went live, and development is paused.',
    stateAr:
      'شغّال: محادثة عربية وتسجيل دخول بجوجل في الإنتاج. لسه مفتوح: المدفوعات ما اشتغلتش، والتطوير متوقف مؤقتًا.',
  },
  'death-valley-os': {
    images: [],
    stateEn:
      'Runs: the sixty-month game loop with offline saves, written in Kotlin and Compose. Still open: no release build or APK, and it has not been tried on a real phone.',
    stateAr:
      'شغّال: حلقة اللعب عبر ستين شهر مع حفظ أوفلاين، مكتوبة بـ Kotlin وCompose. لسه مفتوح: مفيش بناء إصدار ولا APK، ولسه ما اتجربش على موبايل حقيقي.',
  },
  'free-work': {
    images: [],
    stateEn:
      "Runs: separate contractor, assistant, supervisor and admin accounts, publishing tomorrow's places and applying for them. Still open: no real contractor has worked a day on it yet.",
    stateAr:
      'شغّال: حسابات منفصلة للمقاول والمساعد والمشرفين والأدمن، بتنشر أماكن بكرة والتقديم عليها. لسه مفتوح: مفيش مقاول حقيقي اشتغل عليه يوم كامل لسه.',
  },
  'jarvis-ai-assistant': {
    images: [],
    stateEn:
      'Concept only: the boundaries and the workflows are written down. Still open: there is no running code, so there is nothing to try.',
    stateAr:
      'فكرة مكتوبة بس: الحدود ومسارات العمل موثّقة. لسه مفتوح: مفيش كود شغّال، فمفيش حاجة تتجرب.',
  },
  'cpp-problem-solving': {
    images: [],
    stateEn:
      'Practice, not a product: C++ problem sets with the reasoning written next to each solution. Still open: nothing is deployed, because there is nothing to deploy.',
    stateAr:
      'تدريب مش منتج: مسائل C++ وكل حل مكتوب جنبه سبب اختياره. لسه مفتوح: مفيش حاجة منشورة، لأن مفيش حاجة تتنشر.',
  },
};

const CODE_HOST_PATTERN =
  /^https?:\/\/(www\.)?(github\.com|gitlab\.com|bitbucket\.org|codeberg\.org)\//i;

export const isCodeHostUrl = (url?: string): boolean =>
  Boolean(url && CODE_HOST_PATTERN.test(url));

export interface ResolvedProjectLinks {
  evidence?: ProjectEvidence;
  repoUrl?: string;
  liveUrl?: string;
}

/**
 * Resolves the links a project page shows.
 *
 * Some CMS records still carry an early deployment URL in the `repoUrl` field,
 * which made the page label a live site as "Repository". A URL is only shown as
 * the repository when it points at a code host; anything else is a live link.
 */
export const resolveProjectLinks = (project: {
  id?: string;
  slug?: string;
  url?: string;
  repoUrl?: string;
}): ResolvedProjectLinks => {
  const evidence =
    (project.slug ? PROJECT_EVIDENCE[project.slug] : undefined) ??
    (project.id ? PROJECT_EVIDENCE[project.id] : undefined);

  const repoUrl =
    evidence?.repoUrl ?? (isCodeHostUrl(project.repoUrl) ? project.repoUrl : undefined);

  const liveUrl =
    evidence?.liveUrl ??
    project.url ??
    (project.repoUrl && !isCodeHostUrl(project.repoUrl) ? project.repoUrl : undefined);

  return { evidence, repoUrl, liveUrl };
};

export const getProjectEvidence = (idOrSlug?: string): ProjectEvidence | undefined =>
  idOrSlug ? PROJECT_EVIDENCE[idOrSlug] : undefined;
