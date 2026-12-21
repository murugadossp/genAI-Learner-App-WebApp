"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";

const ADMIN_URL = "https://www.genprimer.com/admin";
const ADMIN_SUBLINKS = [
  { href: "https://www.genprimer.com/admin", label: "Overview" },
  {
    href: "https://www.genprimer.com/admin/analytics",
    label: "Analytics & Users",
  },
  { href: "https://www.genprimer.com/admin/brief", label: "Daily Brief" },
  { href: "https://www.genprimer.com/admin/costs", label: "LLM Costs" },
  {
    href: "https://www.genprimer.com/admin/evaluations",
    label: "LLM Evaluations",
  },
] as const;

function getDisplayName(name: string | null, email: string | null): string {
  const trimmed = name?.trim();
  if (trimmed) return trimmed;
  if (email) return email.split("@")[0] ?? "Account";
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
  const [modalOpen, setModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setModalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  if (loading || !authConfigured) {
    return null;
  }

  if (!user) {
    return (
      <>
        <button
          type="button"
          className="auth-btn"
          onClick={() => {
            setModalError(null);
            setModalOpen(true);
          }}
          disabled={busy}
          aria-label="Sign in to GenPrimer"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 18 18"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="#4285F4"
              d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
            />
            <path
              fill="#34A853"
              d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18Z"
            />
            <path
              fill="#FBBC05"
              d="M3.97 10.71A5.41 5.41 0 0 1 3.69 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l3.01-2.33Z"
            />
            <path
              fill="#EA4335"
              d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
            />
          </svg>
          <span>Sign in</span>
        </button>

        {modalOpen && (
          <div
            className="auth-modal-backdrop"
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <div
              className="auth-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="academy-auth-modal-title"
            >
              <button
                type="button"
                className="auth-modal-close"
                aria-label="Close sign-in dialog"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
              <p className="eyebrow">
                <span className="dot" aria-hidden="true" />
                GenPrimer Account
              </p>
              <h2 id="academy-auth-modal-title">Sign in to GenPrimer</h2>
              <p className="auth-modal-sub">
                One sign-in works across genprimer.com, academy.genprimer.com,
                and quiz.genprimer.com.
              </p>
              <div className="auth-modal-actions">
                <button
                  type="button"
                  className="auth-google-btn"
                  disabled={busy}
                  onClick={async () => {
                    setModalError(null);
                    try {
                      await signInWithGoogle();
                      setModalOpen(false);
                    } catch {
                      setModalError(
                        "Sign-in was cancelled or blocked. Please try again.",
                      );
                    }
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 18 18"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      fill="#4285F4"
                      d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
                    />
                    <path
                      fill="#34A853"
                      d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M3.97 10.71A5.41 5.41 0 0 1 3.69 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.04l3.01-2.33Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
                    />
                  </svg>
                  <span>{busy ? "Signing in…" : "Continue with Google"}</span>
                </button>
              </div>
              {modalError && (
                <p className="auth-modal-error" role="alert">
                  {modalError}
                </p>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  const displayName = getDisplayName(user.name, user.email);
  const initials = getInitials(user.name, user.email);

  return (
    <div className="auth-menu-wrap" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="auth-avatar-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Account menu for ${displayName}`}
        title={user.email ? `${displayName} (${user.email})` : displayName}
      >
        {user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.picture}
            alt=""
            className="auth-avatar"
            width={32}
            height={32}
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="auth-avatar auth-avatar-fallback" aria-hidden="true">
            {initials}
          </span>
        )}
      </button>

      {menuOpen && (
        <div className="auth-dropdown" role="menu" aria-label="Account">
          <div className="auth-dropdown-header">
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt=""
                className="auth-avatar auth-avatar-lg"
                width={40}
                height={40}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span
                className="auth-avatar auth-avatar-lg auth-avatar-fallback"
                aria-hidden="true"
              >
                {initials}
              </span>
            )}
            <div className="auth-dropdown-identity">
              <div className="auth-dropdown-name">{displayName}</div>
              {user.email && (
                <div className="auth-dropdown-email">{user.email}</div>
              )}
            </div>
          </div>

          <div className="auth-dropdown-divider" role="separator" />

          {user.isAdmin && (
            <>
              <div
                className="auth-dropdown-items auth-dropdown-group"
                role="group"
                aria-label="Admin"
              >
                <a
                  href={ADMIN_URL}
                  role="menuitem"
                  className="auth-dropdown-item auth-dropdown-group-label"
                  onClick={() => setMenuOpen(false)}
                >
                  Admin
                </a>
                <div className="auth-dropdown-subitems">
                  {ADMIN_SUBLINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      role="menuitem"
                      className="auth-dropdown-item auth-dropdown-subitem"
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="auth-dropdown-divider" role="separator" />
            </>
          )}

          <div className="auth-dropdown-items">
            <button
              type="button"
              role="menuitem"
              className="auth-dropdown-item"
              disabled={busy}
              onClick={async () => {
                setMenuOpen(false);
                await signOut();
              }}
            >
              {busy ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
