import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AuthBrokerError,
  DEFAULT_BROKER_ENDPOINT,
  requestBrokerIdToken,
  resolveAuthStrategy,
  resolveBrokerEndpoint,
} from './authStrategy.ts';

test('resolveAuthStrategy defaults to the Firebase popup', () => {
  assert.equal(resolveAuthStrategy(undefined), 'firebase-popup');
  assert.equal(resolveAuthStrategy(''), 'firebase-popup');
  assert.equal(resolveAuthStrategy('firebase-popup'), 'firebase-popup');
  assert.equal(resolveAuthStrategy('anything-else'), 'firebase-popup');
});

test('resolveAuthStrategy switches to the broker only when asked', () => {
  assert.equal(resolveAuthStrategy('broker'), 'broker');
  assert.equal(resolveAuthStrategy('  BROKER '), 'broker');
});

test('resolveBrokerEndpoint falls back to the default path', () => {
  assert.equal(resolveBrokerEndpoint(undefined), DEFAULT_BROKER_ENDPOINT);
  assert.equal(resolveBrokerEndpoint(''), DEFAULT_BROKER_ENDPOINT);
  assert.equal(resolveBrokerEndpoint('/api/auth/google'), '/api/auth/google');
});

test('requestBrokerIdToken returns the token from a healthy endpoint', async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fakeFetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ idToken: 'token-123' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as unknown as typeof fetch;

  const token = await requestBrokerIdToken('/api/auth/google', fakeFetch);
  assert.equal(token, 'token-123');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/auth/google');
  assert.equal(calls[0].init?.method, 'POST');
});

test('requestBrokerIdToken surfaces a failed status', async () => {
  const fakeFetch = (async () => new Response('nope', { status: 403 })) as unknown as typeof fetch;
  await assert.rejects(() => requestBrokerIdToken('/api/auth/google', fakeFetch), AuthBrokerError);
});

test('requestBrokerIdToken rejects an empty payload', async () => {
  const fakeFetch = (async () =>
    new Response(JSON.stringify({}), { status: 200 })) as unknown as typeof fetch;
  await assert.rejects(() => requestBrokerIdToken('/api/auth/google', fakeFetch), AuthBrokerError);
});
