"use client";

import { useAuth } from "./AuthProvider";

function getFirstName(name: string | null, email: string | null): string {
  const trimmed = name?.trim();
  if (trimmed) {
    return trimmed.split(/\s+/)[0] ?? trimmed;
  }
  if (email) {
    return email.split("@")[0] ?? "Account";
  }
  return "Account";
}

function getInitials(name: string | null, email: string | null): string {
  const source = name?.trim() || email?.split("@")[0] || "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AuthButton() {
  const { user, loading, busy, authConfigured, signInWithGoogle, signOut } =
    useAuth();

  if (loading || !authConfigured) {
    return null;
  }

  if (!user) {
    return (
      <button
        type="button"
        className="auth-btn"
        onClick={() => void signInWithGoogle()}
        disabled={busy}
        aria-label="Sign in with Google"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    );
  }

  const firstName = getFirstName(user.name, user.email);
  const initials = getInitials(user.name, user.email);

  return (
    <div className="auth-user">
      {user.picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.picture}
          alt=""
          className="auth-avatar"
          width={26}
          height={26}
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="auth-avatar auth-avatar-fallback" aria-hidden="true">
          {initials}
        </span>
      )}
      <span className="auth-user-name" title={user.email ?? user.name ?? ""}>
        {firstName}
      </span>
      <button
        type="button"
        className="auth-btn auth-signout"
        onClick={() => void signOut()}
        disabled={busy}
        aria-label={`Sign out ${firstName}`}
      >
        {busy ? "…" : "Sign out"}
      </button>
    </div>
  );
}
