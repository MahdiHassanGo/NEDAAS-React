"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import {
  getCurrentUser,
  loginWithFirebaseToken,
  type UserDto,
  type UserRole,
} from "@/lib/api";

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  backendUser: UserDto | null;
  role: UserRole | null;
  loading: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateBackendUser: (user: UserDto) => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [backendUser, setBackendUser] = useState<UserDto | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const inflightLoginRef = useRef<{
    uid: string | null;
    promise: Promise<void> | null;
  }>({ uid: null, promise: null });

  const performBackendLogin = useCallback(async (user: FirebaseUser) => {
    if (
      inflightLoginRef.current.uid === user.uid &&
      inflightLoginRef.current.promise
    ) {
      return inflightLoginRef.current.promise;
    }

    const promise = (async () => {
      try {
        setLoading(true);
        setAuthError(null);

        const idToken = await user.getIdToken(true);
        await loginWithFirebaseToken(idToken);
        const currentUser = await getCurrentUser(idToken);

        setBackendUser(currentUser);
        setRole(currentUser?.role || null);
      } catch (err) {
        console.error("Backend login failed:", err);
        setBackendUser(null);
        setRole(null);
        setAuthError(err instanceof Error ? err.message : "Backend login failed");

        await signOut(auth);
        setFirebaseUser(null);
        throw err;
      } finally {
        if (inflightLoginRef.current.uid === user.uid) {
          inflightLoginRef.current = { uid: null, promise: null };
        }
        setLoading(false);
      }
    })();

    inflightLoginRef.current = { uid: user.uid, promise };
    return promise;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setBackendUser(null);
        setRole(null);
        setAuthError(null);
        setLoading(false);
        return;
      }

      setFirebaseUser(user);

      try {
        await performBackendLogin(user);
      } catch {
        // already handled above
      }
    });

    return () => unsub();
  }, [performBackendLogin]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    setFirebaseUser(user);
    await performBackendLogin(user);
  }, [performBackendLogin]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } finally {
      setFirebaseUser(null);
      setBackendUser(null);
      setRole(null);
      setAuthError(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!firebaseUser) return;
    const idToken = await firebaseUser.getIdToken();
    const currentUser = await getCurrentUser(idToken);
    setBackendUser(currentUser);
    setRole(currentUser?.role || null);
  }, [firebaseUser]);

  const updateBackendUser = useCallback((user: UserDto) => {
    setBackendUser(user);
    setRole(user.role || null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      backendUser,
      role,
      loading,
      authError,
      loginWithGoogle,
      logout,
      refreshProfile,
      updateBackendUser,
      isAdmin: role === "admin",
    }),
    [
      firebaseUser,
      backendUser,
      role,
      loading,
      authError,
      loginWithGoogle,
      logout,
      refreshProfile,
      updateBackendUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
