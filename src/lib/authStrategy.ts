/**
 * Where the Google sign-in happens is the one part of the Admin Studio that
 * depends on the host, not on the app: Firebase's browser API key is bound to
 * an allow-list of HTTP referrers, so a deployment on a new domain cannot sign
 * in until either that list or the sign-in route changes.
 *
 * This module is the seam. The default strategy keeps the Firebase popup, which
 * is what the current host uses. The broker strategy asks a small same-origin
 * endpoint to run the Google exchange and hands the resulting ID token to
 * Firebase, so the same app code works on any host that can serve one function.
 */

export type AuthStrategy = 'firebase-popup' | 'broker';

export const DEFAULT_BROKER_ENDPOINT = '/api/auth/google';

export function resolveAuthStrategy(raw?: string | null): AuthStrategy {
  const value = (raw ?? '').trim().toLowerCase();
  return value === 'broker' ? 'broker' : 'firebase-popup';
}

export function resolveBrokerEndpoint(raw?: string | null): string {
  const value = (raw ?? '').trim();
  return value || DEFAULT_BROKER_ENDPOINT;
}

export class AuthBrokerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthBrokerError';
  }
}

/**
 * Calls the broker endpoint and returns the Google ID token it produced.
 * Kept free of Firebase so it can be unit tested without the SDK.
 */
export async function requestBrokerIdToken(
  endpoint: string = DEFAULT_BROKER_ENDPOINT,
  fetchImpl: typeof fetch = fetch
): Promise<string> {
  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ provider: 'google.com' }),
    });
  } catch {
    throw new AuthBrokerError('The sign-in endpoint could not be reached.');
  }

  if (!response.ok) {
    throw new AuthBrokerError(`The sign-in endpoint answered ${response.status}.`);
  }

  const payload: unknown = await response.json().catch(() => null);
  const idToken =
    payload && typeof payload === 'object' && 'idToken' in payload
      ? (payload as { idToken?: unknown }).idToken
      : null;

  if (typeof idToken !== 'string' || idToken.length === 0) {
    throw new AuthBrokerError('The sign-in endpoint did not return an ID token.');
  }

  return idToken;
}
