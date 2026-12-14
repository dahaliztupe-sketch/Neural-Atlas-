import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDoc } from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';

export { firebaseConfig };

let appInstance: FirebaseApp;
let authInstance: Auth;
let dbInstance: Firestore;

try {
  appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
  // The lite SDK talks to Firestore over REST. It has no realtime listeners,
  // transactions or long-polling transport, and nothing in this app uses them,
  // so the public read path ships about 105 KB less JavaScript (gzipped).
  dbInstance = databaseId ? getFirestore(appInstance, databaseId) : getFirestore(appInstance);
  authInstance = getAuth(appInstance);
} catch (err) {
  console.warn('Firebase initialization notice:', err);
  // Fallback mocks if needed in isolated non-browser test runs
  appInstance = {} as FirebaseApp;
  authInstance = {} as Auth;
  dbInstance = {} as Firestore;
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const googleProvider = new GoogleAuthProvider();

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
  const currentUser = auth?.currentUser;
  const rawMessage = error instanceof Error ? error.message : String(error);
  const rawCode = extractFirebaseErrorCode(error);
  const errInfo: FirestoreErrorInfo = {
    error: rawMessage,
    ...(rawCode ? { code: rawCode } : {}),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo: currentUser?.providerData?.map((p) => ({
        providerId: p.providerId,
        email: p.email,
      })) || [],
    },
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
