import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { COURSES } from '../data/portfolioData';
import { CV_CONTENT } from '../data/cvData';
import { Printer, ArrowLeft, ArrowRight } from 'lucide-react';

export const CvPage: React.FC = () => {
  const { t, isRtl, language, navigate, setSeoOverride } = useApp();
  const content = CV_CONTENT[language === 'ar' ? 'ar' : 'en'];
  // Header contact line: pick the mail link by its href, never by position.
  const emailLink = content.links.find((link) => link.href.startsWith('mailto:'));
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  useEffect(() => {
    setSeoOverride({
      title:
        language === 'ar'
          ? `السيرة الذاتية · ${t('siteName')}`
          : `CV · Abdalrahman Mostafa`,
      description: content.summary,
      type: 'article',
      keywords: ['CV', 'Abdalrahman Mostafa', 'Intelligent Computing', 'Al-Azhar University'],
    });
    return () => setSeoOverride(null);
  }, [content.summary, language, setSeoOverride, t]);

  const coursework = COURSES.map((course) => (language === 'ar' ? course.nameAr : course.nameEn));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-10 na-cv">
      <div className="flex flex-wrap items-center justify-between gap-3 na-print-hide">
        <button
          type="button"
          onClick={() => navigate('/about')}
          className="inline-flex items-center gap-2 min-h-[44px] text-xs font-mono text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors cursor-pointer"
        >
          <BackIcon className="w-4 h-4" aria-hidden="true" />
          <span>{t('cvBackLabel')}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>{content.printLabel}</span>
        </button>
      </div>

      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-text)]">
          {content.name}
        </h1>
        <p className="text-base text-[var(--color-text)]">{content.headline}</p>
        <p className="text-sm font-mono text-[var(--color-text-subtle)]">
          {content.location} · {emailLink?.value}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {t('cvSummaryHeading')}
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">{content.summary}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.educationHeading}
        </h2>
        {content.education.map((entry) => (
          <div key={entry.title} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-text)]">{entry.title}</h3>
              {entry.period && (
                <span className="text-[11px] font-mono text-[var(--color-text-subtle)]">
                  {entry.period}
                </span>
              )}
            </div>
            {entry.subtitle && (
              <p className="text-sm text-[var(--color-text-muted)]">{entry.subtitle}</p>
            )}
          </div>
        ))}
        <div className="space-y-1">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-text-subtle)]">
            {content.courseworkHeading}
          </h3>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            {coursework.join(' · ')}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.studyHeading}
        </h2>
        {content.study.map((entry) => (
          <div key={entry.title} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--color-text)]">{entry.title}</h3>
              {entry.period && (
                <span className="text-[11px] font-mono text-[var(--color-text-subtle)]">
                  {entry.period}
                </span>
              )}
            </div>
            {entry.subtitle && (
              <p className="text-sm text-[var(--color-text-muted)]">{entry.subtitle}</p>
            )}
            {entry.points && entry.points.length > 0 && (
              <ul className="space-y-1 pt-1">
                {entry.points.map((point) => (
                  <li
                    key={point}
                    className="text-sm text-[var(--color-text-muted)] leading-relaxed ps-4 relative before:absolute before:start-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-[var(--color-secondary)]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.projectsHeading}
        </h2>
        {content.projects.map((entry) => (
          <div key={entry.title} className="space-y-1">
            <h3 className="text-sm font-semibold text-[var(--color-text)]">{entry.title}</h3>
            {entry.subtitle && (
              <p className="text-[13px] text-[var(--color-text-muted)]">{entry.subtitle}</p>
            )}
            {entry.points && entry.points.length > 0 && (
              <ul className="space-y-1 pt-1">
                {entry.points.map((point) => (
                  <li
                    key={point}
                    className="text-sm text-[var(--color-text-muted)] leading-relaxed ps-4 relative before:absolute before:start-0 before:top-2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-[var(--color-secondary)]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.skillsHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {content.skills.map((group) => (
            <div key={group.label} className="space-y-2">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-text-subtle)]">
                {group.label}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => (
                  <li key={item.name} className="text-sm text-[var(--color-text-muted)]">
                    <span className="text-[var(--color-text)]">{item.name}</span>
                    <span className="text-[var(--color-text-subtle)]"> — {item.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.practicalHeading}
        </h2>
        <ul className="space-y-1">
          {content.practical.map((item) => (
            <li key={item} className="text-sm text-[var(--color-text-muted)] leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-[var(--color-secondary)]">
          {content.linksHeading}
        </h2>
        <ul className="space-y-1.5">
          {content.links.map((link) => (
            <li key={link.label} className="text-sm font-mono">
              <span className="text-[var(--color-text-subtle)]">{link.label}: </span>
              <a
                href={link.href}
                className="text-[var(--color-primary)] hover:underline"
                {...(link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {link.value}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="pt-6 border-t border-[var(--color-border-subtle)] space-y-2">
        <p className="text-[11px] text-[var(--color-text-subtle)] leading-relaxed">
          {content.honestyNote}
        </p>
      </footer>
    </div>
  );
};
