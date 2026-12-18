/**
 * What a project card needs before it stands in front of a visitor.
 *
 * The owner's rule (2026-12-18): every card carries a real screenshot, a link
 * when one exists, a status a visitor can read, and his actual role in the
 * work. Nothing here counts words, asks for a number, or scores the writing.
 *
 * Status and role block publishing: both are always authorable from the panel,
 * so a public card missing them is an unfinished card. The screenshot and the
 * link only warn, because some projects honestly have nothing to capture yet
 * (a concept with no running code) and a card still has to be able to say so.
 */
import { isRenderableImageSrc, isValidUrl } from './validation';

export type ProjectCardField = 'screenshot' | 'status' | 'role' | 'link';

export interface ProjectCardReadinessInput {
  id?: string;
  slug?: string;
  statusType?: string;
  statusEn?: string;
  statusAr?: string;
  roleEn?: string;
  roleAr?: string;
  url?: string;
  repoUrl?: string;
  coverImageUrl?: string;
}

export interface ProjectCardReadiness {
  /** Per-field pass/fail, in the order the panel shows them. */
  checks: Record<ProjectCardField, boolean>;
  /** Fields that must be filled before a public card is published. */
  blockingMissing: ProjectCardField[];
  /** Fields worth filling, which never block. */
  warnings: ProjectCardField[];
  /** True only when every one of the four is in place. */
  ready: boolean;
}

export const PROJECT_CARD_FIELDS: ProjectCardField[] = ['screenshot', 'status', 'role', 'link'];

const filled = (value?: string): boolean => Boolean(value && value.trim());

export function evaluateProjectCardReadiness(
  project: ProjectCardReadinessInput,
  options: { hasEvidenceImage?: boolean } = {}
): ProjectCardReadiness {
  const checks: Record<ProjectCardField, boolean> = {
    // A real capture: either the cover image on the record, or a build-time
    // capture that ships with the site (see projectEvidence.ts).
    screenshot: Boolean(options.hasEvidenceImage) || isRenderableImageSrc(project.coverImageUrl),
    // A status a visitor can read, not just the internal enum.
    status: filled(project.statusType) && (filled(project.statusEn) || filled(project.statusAr)),
    // His actual role in the work, stated rather than implied.
    role: filled(project.roleEn) || filled(project.roleAr),
    // A link when one exists. A project with no public build has none.
    link: isValidUrl((project.url || '').trim()) || isValidUrl((project.repoUrl || '').trim()),
  };

  const blockingMissing = (['status', 'role'] as ProjectCardField[]).filter((field) => !checks[field]);
  const warnings = (['screenshot', 'link'] as ProjectCardField[]).filter((field) => !checks[field]);

  return {
    checks,
    blockingMissing,
    warnings,
    ready: blockingMissing.length === 0 && warnings.length === 0,
  };
}
