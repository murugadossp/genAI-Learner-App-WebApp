"use client";

import Link from "next/link";
import { ThemeToggle } from "../src/components/ThemeToggle";
import { ErrorState } from "../src/studio/ErrorState";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <Link className="skip" href="#main">
        Skip to content
      </Link>
      <header>
        <Link className="brand" href="/">
          Gen<span>Primer</span>
        </Link>
        <div className="header-actions">
          <ThemeToggle />
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <ErrorState variant="error" onRetry={reset} digest={error.digest} />
      </main>
      <footer>
        <Link className="brand" href="/">
          Gen<span>Primer</span>
        </Link>
        <span>Build understanding. Then build something.</span>
      </footer>
    </>
  );
}
