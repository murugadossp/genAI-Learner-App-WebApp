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
import type { SessionUser } from "../lib/authConfig";
import { trackEvent } from "../lib/analytics";
import {
  signInWithGoogleAndGetIdToken,
  signOutFirebaseClient,
} from "../lib/firebaseClient";

type AuthContextValue = {
  user: SessionUser | null;
  loading: boolean;
  busy: boolean;
  authConfigured: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  signInOpen: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authConfigured, setAuthConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const openSignIn = useCallback(() => setSignInOpen(true), []);
  const closeSignIn = useCallback(() => setSignInOpen(false), []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setUser(null);
        setAuthConfigured(false);
        return;
      }
      const data = (await res.json()) as {
        user?: SessionUser | null;
        authConfigured?: boolean;
      };
      setUser(data.user ?? null);
      setAuthConfigured(Boolean(data.authConfigured));
    } catch {
      setUser(null);
      setAuthConfigured(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refresh]);

  const signInWithGoogle = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const idToken = await signInWithGoogleAndGetIdToken();
      const res = await fetch("/api/auth/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || "Could not create session");
      }
      const data = (await res.json()) as { user?: SessionUser | null };
      setUser(data.user ?? null);
      if (data.user) {
        trackEvent("auth_signed_in", { target: "academy" });
      }
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (
        code !== "auth/popup-closed-by-user" &&
        code !== "auth/cancelled-popup-request"
      ) {
        setError(err instanceof Error ? err.message : "Sign-in failed");
      }
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      await signOutFirebaseClient();
      setUser(null);
    } catch {
      setUser(null);
    } finally {
      setBusy(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      busy,
      authConfigured,
      error,
      signInWithGoogle,
      signOut,
      refresh,
      signInOpen,
      openSignIn,
      closeSignIn,
    }),
    [
      user,
      loading,
      busy,
      authConfigured,
      error,
      signInWithGoogle,
      signOut,
      refresh,
      signInOpen,
      openSignIn,
      closeSignIn,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
