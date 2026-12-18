import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateProjectCardReadiness } from './cardReadiness';

const complete = {
  id: 'example',
  statusType: 'in_development',
  statusEn: 'In development',
  statusAr: 'قيد التطوير',
  roleEn: 'Built the rules and directed the code',
  roleAr: 'وضعت القواعد ووجهت الكود',
  url: 'https://example.pages.dev',
  repoUrl: 'https://github.com/example/repo',
  coverImageUrl: 'https://example.pages.dev/shot.png',
};

test('a card with a capture, a status, a role and a link is ready', () => {
  const readiness = evaluateProjectCardReadiness(complete);
  assert.equal(readiness.ready, true);
  assert.deepEqual(readiness.blockingMissing, []);
  assert.deepEqual(readiness.warnings, []);
});

test('a build-time capture satisfies the screenshot check without a cover image', () => {
  const readiness = evaluateProjectCardReadiness(
    { ...complete, coverImageUrl: '' },
    { hasEvidenceImage: true }
  );
  assert.equal(readiness.checks.screenshot, true);
  assert.equal(readiness.ready, true);
});

test('a missing status label blocks publishing even when the status type is set', () => {
  const readiness = evaluateProjectCardReadiness({ ...complete, statusEn: '', statusAr: '   ' });
  assert.equal(readiness.checks.status, false);
  assert.deepEqual(readiness.blockingMissing, ['status']);
  assert.equal(readiness.ready, false);
});

test('a missing role blocks publishing', () => {
  const readiness = evaluateProjectCardReadiness({ ...complete, roleEn: '', roleAr: undefined });
  assert.deepEqual(readiness.blockingMissing, ['role']);
  assert.equal(readiness.ready, false);
});

test('a project with no capture and no link warns without blocking', () => {
  const readiness = evaluateProjectCardReadiness({
    id: 'concept',
    statusType: 'practicing',
    statusEn: 'Concept only',
    roleEn: 'Wrote the boundaries and workflows',
  });
  assert.deepEqual(readiness.blockingMissing, []);
  assert.deepEqual(readiness.warnings, ['screenshot', 'link']);
  assert.equal(readiness.ready, false);
});

test('one language is enough for the status and the role', () => {
  const readiness = evaluateProjectCardReadiness({
    ...complete,
    statusAr: '',
    roleEn: '',
  });
  assert.equal(readiness.checks.status, true);
  assert.equal(readiness.checks.role, true);
});

test('a non-http link does not count as a link', () => {
  const readiness = evaluateProjectCardReadiness({ ...complete, url: 'example.pages.dev', repoUrl: '' });
  assert.equal(readiness.checks.link, false);
  assert.deepEqual(readiness.warnings, ['link']);
});
