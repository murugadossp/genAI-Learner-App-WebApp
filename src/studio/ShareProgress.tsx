"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { normalizeChapterHref, useLearningProgress } from "./progress";
import { publishedChapters } from "./publishedChapters";
import {
  computeTrackProgress,
  guidedTracks,
  type TrackProgressSummary,
} from "./tracks";
import styles from "./ShareProgress.module.css";

const TOTAL_PUBLISHED_LESSONS = publishedChapters.reduce(
  (sum, chapter) => sum + chapter.lessonCount,
  0,
);
const TOTAL_CHAPTERS = publishedChapters.length;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function renderMilestoneCardToCanvas(data: {
  completedLessons: number;
  totalLessons: number;
  overallPercent: number;
  chaptersStarted: number;
  totalChapters: number;
  tracksStarted: number;
  trackSummaries: TrackProgressSummary[];
}): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Outer canvas background
  ctx.fillStyle = "#17221e";
  ctx.fillRect(0, 0, 1200, 630);

  // Inner editorial card
  drawRoundedRect(ctx, 36, 36, 1128, 558, 24);
  ctx.fillStyle = "#202d29";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#3c4d44";
  ctx.stroke();

  // Subtle top accent bar
  drawRoundedRect(ctx, 36, 36, 1128, 8, 4);
  ctx.fillStyle = "#dce9a7";
  ctx.fill();

  // Brand header
  ctx.fillStyle = "#bdcba9";
  ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("GENPRIMER ACADEMY", 84, 102);

  // Milestone badge
  const badgeText = "LEARNING MILESTONE";
  ctx.font = "700 14px ui-monospace, SFMono-Regular, Menlo, monospace";
  const badgeWidth = ctx.measureText(badgeText).width + 32;
  drawRoundedRect(ctx, 1116 - badgeWidth, 76, badgeWidth, 34, 17);
  ctx.fillStyle = "#dce9a7";
  ctx.fill();
  ctx.fillStyle = "#202720";
  ctx.fillText(badgeText, 1116 - badgeWidth + 16, 98);

  // Main headline
  ctx.fillStyle = "#f1f4e9";
  ctx.font =
    "700 42px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillText(
    `${data.completedLessons} of ${data.totalLessons} lessons completed`,
    84,
    172,
  );

  // 3 stat tiles
  const stats = [
    {
      label: "OVERALL PROGRESS",
      value: `${data.overallPercent}%`,
    },
    {
      label: "CHAPTERS STARTED",
      value: `${data.chaptersStarted} / ${data.totalChapters}`,
    },
    {
      label: "TRACKS IN PROGRESS",
      value: `${data.tracksStarted} / ${data.trackSummaries.length}`,
    },
  ];

  const tileWidth = 326;
  const tileGap = 27;
  stats.forEach((stat, idx) => {
    const x = 84 + idx * (tileWidth + tileGap);
    const y = 204;
    drawRoundedRect(ctx, x, y, tileWidth, 96, 14);
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(189, 203, 169, 0.24)";
    ctx.stroke();

    ctx.fillStyle = "#bdcba9";
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(stat.label, x + 22, y + 36);

    ctx.fillStyle = "#f1f4e9";
    ctx.font =
      "700 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(stat.value, x + 22, y + 76);
  });

  // Track progress rows
  data.trackSummaries.forEach((summary, idx) => {
    const rowY = 344 + idx * 58;
    ctx.fillStyle = "#f1f4e9";
    ctx.font =
      "600 19px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(summary.track.title, 84, rowY);

    const countText = `${summary.completedLessons} / ${summary.totalLessons} lessons (${summary.percent}%)`;
    ctx.fillStyle = "#bdcba9";
    ctx.font =
      "500 17px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    const textWidth = ctx.measureText(countText).width;
    ctx.fillText(countText, 1116 - textWidth, rowY);

    // Bar track
    drawRoundedRect(ctx, 84, rowY + 14, 1032, 12, 6);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fill();

    // Bar fill
    if (summary.percent > 0) {
      const fillWidth = Math.max(
        12,
        Math.round((1032 * summary.percent) / 100),
      );
      drawRoundedRect(ctx, 84, rowY + 14, fillWidth, 12, 6);
      ctx.fillStyle = "#dce9a7";
      ctx.fill();
    }
  });

  // Footer divider
  ctx.strokeStyle = "rgba(189, 203, 169, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(84, 526);
  ctx.lineTo(1116, 526);
  ctx.stroke();

  // Footer domain & tagline
  ctx.fillStyle = "#dce9a7";
  ctx.font = "700 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("academy.genprimer.com", 84, 562);

  const tagline = "Interactive AI & GenAI Learning Studio";
  ctx.fillStyle = "#bdcba9";
  ctx.font =
    "500 17px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  const taglineWidth = ctx.measureText(tagline).width;
  ctx.fillText(tagline, 1116 - taglineWidth, 562);

  return canvas;
}

export default function ShareProgress() {
  const progress = useLearningProgress();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  const completedLessons = Object.keys(progress.completed).length;
  const overallPercent =
    TOTAL_PUBLISHED_LESSONS > 0
      ? Math.min(
          100,
          Math.round((completedLessons / TOTAL_PUBLISHED_LESSONS) * 100),
        )
      : 0;

  const startedChapterHrefs = new Set(
    Object.values(progress.visited).map((item) =>
      normalizeChapterHref(item.chapterHref),
    ),
  );
  const chaptersStarted = startedChapterHrefs.size;

  const trackSummaries = guidedTracks.map((track) =>
    computeTrackProgress(track, progress),
  );
  const tracksStarted = trackSummaries.filter(
    (summary) => summary.startedChapters > 0 || summary.completedLessons > 0,
  ).length;

  const openDialog = () => {
    setCopied(false);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      setCopied(false);
      triggerRef.current?.focus();
    };
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, []);

  const buildPlainTextSummary = () => {
    const trackLines = trackSummaries.map(
      (s) =>
        `- ${s.track.title}: ${s.completedLessons}/${s.totalLessons} lessons (${s.percent}%)`,
    );
    return [
      "GenPrimer Academy — Learning Progress",
      `Lessons completed: ${completedLessons} / ${TOTAL_PUBLISHED_LESSONS} (${overallPercent}%)`,
      `Chapters started: ${chaptersStarted} / ${TOTAL_CHAPTERS}`,
      "Guided tracks:",
      ...trackLines,
      "https://academy.genprimer.com",
    ].join("\n");
  };

  const handleCopySummary = async () => {
    const text = buildPlainTextSummary();
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch {
        // Ignore if copy is blocked in headless browsers.
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
  };

  const handleDownloadPng = () => {
    const canvas = renderMilestoneCardToCanvas({
      completedLessons,
      totalLessons: TOTAL_PUBLISHED_LESSONS,
      overallPercent,
      chaptersStarted,
      totalChapters: TOTAL_CHAPTERS,
      tracksStarted,
      trackSummaries,
    });
    const link = document.createElement("a");
    link.download = "genprimer-academy-progress.png";
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={openDialog}
      >
        Share progress
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="share-progress-title"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeDialog();
          }
        }}
      >
        <div className={styles.dialogInner}>
          <div className={styles.dialogHeader}>
            <div>
              <div className="eyebrow">Milestone card</div>
              <h2 id="share-progress-title" className={styles.dialogTitle}>
                Share your progress
              </h2>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close share progress dialog"
              onClick={closeDialog}
            >
              ×
            </button>
          </div>

          <div className={styles.milestoneCard}>
            <div className={styles.cardBrandRow}>
              <span className={styles.brandName}>GenPrimer Academy</span>
              <span className={styles.milestonePill}>Learning milestone</span>
            </div>

            <p className={styles.cardHeadline}>
              {completedLessons} of {TOTAL_PUBLISHED_LESSONS} lessons completed
            </p>

            <div className={styles.statGrid}>
              <div className={styles.statTile}>
                <span className={styles.statLabel}>Overall</span>
                <span className={styles.statValue}>{overallPercent}%</span>
              </div>
              <div className={styles.statTile}>
                <span className={styles.statLabel}>Chapters started</span>
                <span className={styles.statValue}>
                  {chaptersStarted} / {TOTAL_CHAPTERS}
                </span>
              </div>
              <div className={styles.statTile}>
                <span className={styles.statLabel}>Tracks active</span>
                <span className={styles.statValue}>
                  {tracksStarted} / {guidedTracks.length}
                </span>
              </div>
            </div>

            <div className={styles.tracksBlock}>
              {trackSummaries.map((summary) => (
                <div key={summary.track.id} className={styles.trackRow}>
                  <div className={styles.trackRowHeader}>
                    <span className={styles.trackRowTitle}>
                      {summary.track.title}
                    </span>
                    <span className={styles.trackRowCount}>
                      {summary.completedLessons} / {summary.totalLessons}{" "}
                      lessons
                    </span>
                  </div>
                  <div className={styles.trackBar} aria-hidden="true">
                    <span
                      className={styles.trackBarFill}
                      style={{ width: `${summary.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.cardFooter}>
              <span className={styles.cardDomain}>academy.genprimer.com</span>
              <span>Interactive AI &amp; GenAI Curriculum</span>
            </div>
          </div>

          <div className={styles.actionsRow}>
            <button
              type="button"
              className={styles.primaryAction}
              onClick={handleCopySummary}
            >
              {copied ? "Copied" : "Copy summary"}
            </button>
            <button
              type="button"
              className={styles.secondaryAction}
              onClick={handleDownloadPng}
            >
              Download card (PNG)
            </button>
            <span className={styles.copyFeedback} aria-live="polite">
              {copied ? "Copied summary to clipboard" : ""}
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
