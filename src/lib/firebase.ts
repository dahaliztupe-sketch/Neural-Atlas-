import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, doc, getDoc } from 'firebase/firestore/lite';
import rawFirebaseConfig from '../../firebase-applet-config.json';

/**
 * The browser API key can be supplied by the host instead of the committed
 * config. It is a public value either way (every visitor downloads it), but
 * keeping the deploy's own key out of the repository means rotating or
 * restricting it is a settings change, not a code change.
 */
// `import.meta.env` exists only under Vite; the node test runner has no such
// object, so read it defensively rather than crashing at import time.
const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const envApiKey = viteEnv?.VITE_FIREBASE_API_KEY?.trim();
const firebaseConfig = envApiKey
  ? { ...rawFirebaseConfig, apiKey: envApiKey }
  : rawFirebaseConfig;

export { firebaseConfig };

let appInstance: FirebaseApp;
let dbInstance: Firestore;

try {
  appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
  // The lite SDK talks to Firestore over REST. It has no realtime listeners,
  // transactions or long-polling transport, and nothing in this app uses them,
  // so the public read path ships about 105 KB less JavaScript (gzipped).
  dbInstance = databaseId ? getFirestore(appInstance, databaseId) : getFirestore(appInstance);
} catch (err) {
  console.warn('Firebase initialization notice:', err);
  // Fallback mocks if needed in isolated non-browser test runs
  appInstance = {} as FirebaseApp;
  dbInstance = {} as Firestore;
}

export const app = appInstance;
export const db = dbInstance;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  code?: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function extractFirebaseErrorCode(error: unknown): string | undefined {
  if (error && typeof error === 'object' && 'code' in error) {
    const raw = (error as { code?: unknown }).code;
    if (typeof raw === 'string' && raw.trim()) {
      return raw.trim();
    }
  }
  return undefined;
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const rawCode = extractFirebaseErrorCode(error);
  const errInfo: FirestoreErrorInfo = {
    error: rawMessage,
    ...(rawCode ? { code: rawCode } : {}),
    // Auth is loaded lazily, so the error payload carries no user details.
    authInfo: {},
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let activeConnectionTest: Promise<boolean> | null = null;

export async function testConnection(): Promise<boolean> {
  if (!db || !db.type) return false;
  if (activeConnectionTest) return activeConnectionTest;

  activeConnectionTest = (async () => {
    try {
      await getDoc(doc(db, 'test', 'connection'));
      return true;
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
        return false;
      }
      return true;
    } finally {
      activeConnectionTest = null;
    }
  })();

  return activeConnectionTest;
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    void testConnection();
  }, 0);
}

/**
 * Firebase Auth is only needed behind the admin sign-in, so it is fetched on
 * demand instead of shipping in the first load.
 */
export async function loadFirebaseAuth() {
  try {
    const sdk = await import('firebase/auth');
    return {
      auth: sdk.getAuth(appInstance),
      googleProvider: new sdk.GoogleAuthProvider(),
      onAuthStateChanged: sdk.onAuthStateChanged,
      signInWithPopup: sdk.signInWithPopup,
      signOut: sdk.signOut,
    };
  } catch (err) {
    console.warn('Firebase Auth is unavailable:', err);
    return null;
  }
}
