import Link from "next/link";
import styles from "./ErrorState.module.css";

export type ErrorStateVariant = "not-found" | "error";

export interface ErrorStateProps {
  variant: ErrorStateVariant;
  onRetry?: () => void;
  digest?: string;
}

const COPY: Record<
  ErrorStateVariant,
  { badge: string; heading: string; description: string }
> = {
  "not-found": {
    badge: "404",
    heading: "Page not found",
    description:
      "The lesson, path, or page you requested isn't here. It may have moved, or the address might have a typo.",
  },
  error: {
    badge: "Unexpected error",
    heading: "Something went wrong",
    description:
      "An unexpected error interrupted this page. Try loading it again, or return to the studio to pick up where you left off.",
  },
};

export function ErrorState({ variant, onRetry, digest }: ErrorStateProps) {
  const { badge, heading, description } = COPY[variant];
  const isError = variant === "error";

  return (
    <section className={styles.wrap} aria-labelledby="error-state-heading">
      <div className={styles.card}>
        <p className={styles.badge}>
          <span
            className={
              isError
                ? `${styles.badgeDot} ${styles.badgeDotError}`
                : styles.badgeDot
            }
            aria-hidden="true"
          />
          {badge}
        </p>

        <h1 id="error-state-heading" className={styles.heading}>
          {heading}
        </h1>

        <p className={styles.copy}>{description}</p>

        <div className={styles.actions}>
          {onRetry ? (
            <button
              type="button"
              className={styles.primaryAction}
              onClick={onRetry}
            >
              Try again
            </button>
          ) : null}

          <Link
            href="/studio"
            className={onRetry ? styles.secondaryAction : styles.primaryAction}
          >
            Open Studio <span aria-hidden="true">↗</span>
          </Link>

          <Link href="/" className={styles.secondaryAction}>
            Back to home
          </Link>
        </div>

        <p className={styles.hint}>
          Tip: Press <kbd className={styles.kbd}>⌘K</kbd> or{" "}
          <kbd className={styles.kbd}>/</kbd> (or use Search in the header) to
          jump directly to any lesson or chapter.
        </p>

        {digest ? (
          <p className={styles.digest}>Error reference: {digest}</p>
        ) : null}
      </div>
    </section>
  );
}
