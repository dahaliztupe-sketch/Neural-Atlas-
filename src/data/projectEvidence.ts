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
    repoUrl: 'https://github.com/dahaliztupe-sketch/abdalrahmanmostafa',
    liveUrl: 'https://abdalrahman-neural-atlas.pages.dev',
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
