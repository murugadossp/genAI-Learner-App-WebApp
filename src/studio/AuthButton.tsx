"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { GoogleMark } from "./GoogleMark";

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
  const { user, loading, busy, authConfigured, openSignIn, signOut } =
    useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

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
    // Hidden on phones, where the menu offers sign-in instead.
    return (
      <button
        type="button"
        className="auth-btn"
        onClick={openSignIn}
        disabled={busy}
        aria-label="Sign in to GenPrimer"
      >
        <GoogleMark size={15} />
        <span>Sign in</span>
      </button>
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
