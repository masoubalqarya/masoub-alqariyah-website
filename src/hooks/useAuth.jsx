"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onIdTokenChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOut,
  mapAuthError,
} from "@/lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onIdTokenChanged(auth, (next) => {
      setUser(next ? {
        uid: next.uid, email: next.email, phoneNumber: next.phoneNumber,
        displayName: next.displayName, photoURL: next.photoURL, isAnonymous: next.isAnonymous,
      } : null);
      setLoading(false);
    });
    return unsub;
  }, []);

  const isFullAccount = Boolean(user && !user.isAnonymous);

  const value = useMemo(
    () => ({
      user,
      loading,
      isFullAccount,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signOut,
      mapAuthError,
    }),
    [user, loading, isFullAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
