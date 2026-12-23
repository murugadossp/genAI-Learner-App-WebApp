"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { GoogleMark } from "./GoogleMark";

export type NavLink = {
  href: string;
  label: string;
  active?: boolean;
  external?: boolean;
};

export function MobileNav({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const { user, loading, busy, authConfigured, openSignIn } = useAuth();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => buttonRef.current?.focus());
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="mobile-nav-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label="Toggle navigation menu"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span aria-hidden="true">{open ? "✕" : "☰"}</span>
      </button>
      {open && (
        <nav
          id="mobile-nav"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {links.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={link.active ? "nav-active" : undefined}
                aria-current={link.active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ),
          )}
          {!loading && authConfigured && !user && (
            <button
              type="button"
              className="mobile-nav-signin"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                openSignIn();
              }}
            >
              <GoogleMark size={15} />
              Sign in
            </button>
          )}
        </nav>
      )}
    </>
  );
}
