"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";

import {
  observeFirebaseAuth,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebase,
  signUpWithEmail,
} from "@/lib/firebase/auth";
import { useProgressStore } from "@/store/progress-store";

interface AuthContextValue {
  user: User | null;
  isGuest: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  linkGuestProgress: (uid: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const linkGuestProgress = useProgressStore((state) => state.linkGuestProgress);

  useEffect(() => {
    return observeFirebaseAuth((currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        void linkGuestProgress(currentUser.uid);
      }
    });
  }, [linkGuestProgress]);

  useEffect(() => {
    if (!user) return;
    return useProgressStore.subscribe((state) => {
      void state.syncToFirebase(user.uid);
    });
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmail(email, password);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      await signUpWithEmail(email, password, displayName);
    },
    [],
  );

  const signInGoogle = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await signOutFirebase();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isGuest: !user,
      loading,
      signIn,
      signUp,
      signInGoogle,
      signOut,
      linkGuestProgress,
    }),
    [user, loading, signIn, signUp, signInGoogle, signOut, linkGuestProgress],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useUser(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useUser must be used within AuthProvider");
  }
  return context;
}
