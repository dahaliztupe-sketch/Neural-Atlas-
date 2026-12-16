import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { loadFirebaseAuth } from '../lib/firebase';
import { useApp } from './AppContext';
import { matchRoute } from '../router/router';
import { isConfiguredOwner, isPlaceholderEmailConfigured, OWNER_EMAIL_ALLOWLIST } from '../lib/adminConfig';
import {
  requestBrokerIdToken,
  resolveAuthStrategy,
  resolveBrokerEndpoint,
} from '../lib/authStrategy';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isOwner: boolean;
  isPlaceholderConfigured: boolean;
  configuredOwnerEmail: string;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Only these routes read the signed-in user, so only they pay for the auth SDK
// (which also pulls Google's api.js for the sign-in popup). The public pages
// never touch it.
const AUTH_ROUTES = new Set(['notes', 'note-detail', 'project-detail', 'admin']);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { currentPath } = useApp();
  const needsAuth = useMemo(() => AUTH_ROUTES.has(matchRoute(currentPath).routeName), [currentPath]);

  useEffect(() => {
    if (!needsAuth) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    // The auth SDK is fetched only when something needs it.
    void loadFirebaseAuth().then((sdk) => {
      if (cancelled) return;
      if (!sdk) {
        setLoading(false);
        return;
      }
      unsubscribe = sdk.onAuthStateChanged(
        sdk.auth,
        (currentUser) => {
          setUser(currentUser);
          setLoading(false);
        },
        (err: { message: string }) => {
          console.error('Auth state change error:', err);
          setError(err.message);
          setLoading(false);
        }
      );
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [needsAuth]);

  const signInWithGoogle = async () => {
    setError(null);
    try {
      const sdk = await loadFirebaseAuth();
      if (!sdk || !sdk.auth || !sdk.auth.app) {
        throw new Error('Firebase Authentication is not configured or unavailable.');
      }
      // Which route the Google exchange takes is a host decision, not an app
      // one; see src/lib/authStrategy.ts. The default is the Firebase popup.
      const strategy = resolveAuthStrategy(import.meta.env.VITE_AUTH_STRATEGY);
      if (strategy === 'broker') {
        const idToken = await requestBrokerIdToken(
          resolveBrokerEndpoint(import.meta.env.VITE_AUTH_BROKER_ENDPOINT)
        );
        await sdk.signInWithCredential(sdk.auth, sdk.credentialFromIdToken(idToken));
      } else {
        await sdk.signInWithPopup(sdk.auth, sdk.googleProvider);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Google Sign-In failed:', err);
      setError(msg);
      throw err;
    }
  };

  const signOut = async () => {
    setError(null);
    try {
      const sdk = await loadFirebaseAuth();
      if (sdk && sdk.auth && sdk.auth.app) {
        await sdk.signOut(sdk.auth);
      }
      setUser(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('Sign out error:', err);
      setError(msg);
    }
  };

  const clearError = () => setError(null);

  const isOwner = Boolean(user && isConfiguredOwner(user.email, user.emailVerified));
  const isPlaceholderConfigured = isPlaceholderEmailConfigured();

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isOwner,
        isPlaceholderConfigured,
        configuredOwnerEmail: OWNER_EMAIL_ALLOWLIST,
        error,
        signInWithGoogle,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
