import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_EVIDENCE, isCodeHostUrl, resolveProjectLinks } from './projectEvidence';

test('project evidence points at files that exist in the build', () => {
  const entries = Object.entries(PROJECT_EVIDENCE);
  assert.ok(entries.length > 0);
  for (const [projectId, evidence] of entries) {
    assert.ok(evidence.images.length > 0, `${projectId} has no images`);
    for (const image of evidence.images) {
      assert.ok(image.altEn && image.altAr, `${image.src} is missing an alt in one language`);
      assert.ok(
        fs.existsSync(path.join(process.cwd(), 'public', image.src)),
        `${image.src} is referenced but not present in public/`
      );
    }
  }
});

test('a deployment URL in the repo field is shown as a live site, never as the repository', () => {
  const stale = resolveProjectLinks({
    id: 'neural-atlas',
    slug: 'neural-atlas',
    repoUrl: 'https://neural-atlas-one.vercel.app',
  });

  assert.equal(stale.repoUrl, 'https://github.com/dahaliztupe-sketch/abdalrahmanmostafa');
  assert.equal(stale.liveUrl, 'https://abdalrahman-neural-atlas.pages.dev');

  const unrelated = resolveProjectLinks({
    id: 'not-in-evidence',
    repoUrl: 'https://example-project.vercel.app',
  });
  assert.equal(unrelated.repoUrl, undefined);
  assert.equal(unrelated.liveUrl, 'https://example-project.vercel.app');

  const withRepo = resolveProjectLinks({
    id: 'not-in-evidence',
    repoUrl: 'https://github.com/example/repo',
  });
  assert.equal(withRepo.repoUrl, 'https://github.com/example/repo');
  assert.equal(withRepo.liveUrl, undefined);
});

test('isCodeHostUrl only accepts code hosts', () => {
  assert.equal(isCodeHostUrl('https://github.com/dahaliztupe-sketch/Neural-Atlas-'), true);
  assert.equal(isCodeHostUrl('https://gitlab.com/example/repo'), true);
  assert.equal(isCodeHostUrl('https://neural-atlas-abdalrahman.netlify.app'), false);
  assert.equal(isCodeHostUrl(undefined), false);
});
