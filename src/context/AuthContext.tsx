import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { loadFirebaseAuth } from '../lib/firebase';
import { isConfiguredOwner, isPlaceholderEmailConfigured, OWNER_EMAIL_ALLOWLIST } from '../lib/adminConfig';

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

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
  }, []);

  const signInWithGoogle = async () => {
    setError(null);
    try {
      const sdk = await loadFirebaseAuth();
      if (!sdk || !sdk.auth || !sdk.auth.app) {
        throw new Error('Firebase Authentication is not configured or unavailable.');
      }
      await sdk.signInWithPopup(sdk.auth, sdk.googleProvider);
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
