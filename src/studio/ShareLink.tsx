"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { copyText } from "../lib/copyText";
import { SITE_URL } from "./site";
import styles from "./ShareLink.module.css";

export function ShareLink({ title, label }: { title: string; label: string }) {
  const url = `${SITE_URL}${usePathname() ?? ""}`;
  const [status, setStatus] = useState("");

  const share = async () => {
    setStatus("");
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // The learner closed the share sheet: nothing more to do.
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    setStatus(
      (await copyText(url)) ? "Link copied." : `Copy this link: ${url}`,
    );
  };

  return (
    <div className={styles.share}>
      <button type="button" className={styles.button} onClick={share}>
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v8h14v-8" />
        </svg>
        {label}
      </button>
      {/* No role="status": lesson checks already own that landmark. */}
      <span className={styles.status} aria-live="polite">
        {status}
      </span>
    </div>
  );
}
