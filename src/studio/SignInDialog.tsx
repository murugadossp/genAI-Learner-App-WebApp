"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthProvider";
import { GoogleMark } from "./GoogleMark";

// One dialog for every sign-in trigger (header button and phone menu). It is
// rendered by Shell, so it stays mounted when the phone menu closes.
export function SignInDialog() {
  const { signInOpen, closeSignIn, busy, signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const wasOpenRef = useRef(false);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (signInOpen) {
      if (!dialog || dialog.open) return;
      setError(null);
      openerRef.current = document.activeElement as HTMLElement | null;
      wasOpenRef.current = true;
      dialog.showModal();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      // The phone menu's trigger is gone once the menu closes, so fall back to
      // the menu toggle.
      const opener = openerRef.current;
      const target =
        opener?.isConnected && opener !== document.body
          ? opener
          : document.querySelector<HTMLElement>(".mobile-nav-toggle");
      target?.focus();
    }
  }, [signInOpen]);

  if (!signInOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className="auth-modal"
      aria-labelledby="academy-auth-modal-title"
      onClose={closeSignIn}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSignIn();
      }}
    >
      <div className="auth-modal-body">
        <button
          type="button"
          className="auth-modal-close"
          aria-label="Close sign-in dialog"
          onClick={closeSignIn}
        >
          ×
        </button>
        <p className="eyebrow">
          <span className="dot" aria-hidden="true" />
          GenPrimer Account
        </p>
        <h2 id="academy-auth-modal-title">Sign in to GenPrimer</h2>
        <p className="auth-modal-sub">
          One sign-in works across genprimer.com, academy.genprimer.com, and
          quiz.genprimer.com.
        </p>
        <div className="auth-modal-actions">
          <button
            type="button"
            className="auth-google-btn"
            disabled={busy}
            onClick={async () => {
              setError(null);
              try {
                await signInWithGoogle();
                closeSignIn();
              } catch {
                setError("Sign-in was cancelled or blocked. Please try again.");
              }
            }}
          >
            <GoogleMark size={18} />
            <span>{busy ? "Signing in…" : "Continue with Google"}</span>
          </button>
        </div>
        {error && (
          <p className="auth-modal-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </dialog>
  );
}
