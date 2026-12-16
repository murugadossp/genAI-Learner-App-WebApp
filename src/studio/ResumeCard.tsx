"use client";
import Link from "next/link";
import { useState } from "react";
import {
  normalizeChapterHref,
  normalizeHref,
  resetProgress,
  toggleBookmark,
  useLearningProgress,
} from "./progress";
import { publishedChapters } from "./publishedChapters";
import ShareProgress from "./ShareProgress";
import styles from "./Dashboard.module.css";

const chapterLessonCounts = new Map(
  publishedChapters.map((chapter) => [
    normalizeChapterHref(chapter.href),
    chapter.lessonCount,
  ]),
);

const totalPublishedLessons = publishedChapters.reduce(
  (sum, chapter) => sum + chapter.lessonCount,
  0,
);

export function ResumeCard({ defaultHref }: { defaultHref: string }) {
  const progress = useLearningProgress();
  const lastLesson = progress.lastLesson;

  if (lastLesson) {
    const isCompleted = Boolean(progress.completed[lastLesson.href]);
    return (
      <div className="resume">
        <div>
          <div className="eyebrow">
            Continue learning · {lastLesson.chapterLabel}
          </div>
          <h2>{lastLesson.title}</h2>
          <p className="muted">
            Lesson {lastLesson.number} ·{" "}
            {isCompleted
              ? "Completed · Review anytime"
              : "Pick up where you left off"}
          </p>
          <div className={styles.resumeActions}>
            <Link className="button" href={lastLesson.href}>
              Continue lesson <span>→</span>
            </Link>
            <ShareProgress />
          </div>
        </div>
        <div className="resume-art" aria-hidden="true">
          <span>Lesson</span>
          <span className="resume-token">{lastLesson.number}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="resume">
      <div>
        <div className="eyebrow">Recommended starting point</div>
        <h2>
          One token.
          <br />A world of possibilities.
        </h2>
        <p className="muted">How a model predicts the next token</p>
        <div className={styles.resumeActions}>
          <Link className="button" href={defaultHref}>
            Start lesson <span>→</span>
          </Link>
          <ShareProgress />
        </div>
      </div>
      <div className="resume-art" aria-hidden="true">
        <span>The</span>
        <span>sky</span>
        <span className="resume-token">?</span>
      </div>
    </div>
  );
}

export function WorkspaceNote() {
  const progress = useLearningProgress();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const visitedCount = Object.keys(progress.visited).length;
  const completedCount = Object.keys(progress.completed).length;
  const bookmarkCount = Object.keys(progress.bookmarks).length;
  const hasProgress =
    visitedCount > 0 || completedCount > 0 || bookmarkCount > 0;

  return (
    <div className="sidebar-note">
      <strong>Your next “aha” awaits.</strong>
      <p>Small steps add up to a clearer picture.</p>
      <div className="sidebar-progress-pills">
        <span className={visitedCount > 0 ? "pill explored" : "pill"}>
          {visitedCount > 0
            ? `${visitedCount} ${visitedCount === 1 ? "lesson" : "lessons"} explored`
            : "Saved on this device"}
        </span>
        {completedCount > 0 && (
          <span className="pill completed">✓ {completedCount} completed</span>
        )}
      </div>
      {hasProgress && (
        <div className="sidebar-reset">
          {confirmingReset ? (
            <div
              className="reset-confirm"
              role="group"
              aria-label="Confirm progress reset"
            >
              <p className="reset-confirm-label">Reset progress?</p>
              <div className="reset-confirm-actions">
                <button
                  type="button"
                  className="reset-confirm-btn"
                  onClick={() => {
                    resetProgress();
                    setConfirmingReset(false);
                  }}
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  className="reset-cancel-btn"
                  onClick={() => setConfirmingReset(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="reset-progress-trigger"
              onClick={() => setConfirmingReset(true)}
            >
              Reset progress
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ExploredBadge({ href }: { href: string }) {
  const progress = useLearningProgress();
  const normalizedHref = normalizeHref(href);

  if (progress.completed[normalizedHref]) {
    return <span className="pill completed">✓ Completed</span>;
  }

  if (!progress.visited[normalizedHref]) {
    return null;
  }

  return <span className="pill explored">Explored</span>;
}

export function OverallProgressBar() {
  const progress = useLearningProgress();
  const visitedCount = Object.keys(progress.visited).length;
  const completedCount = Object.keys(progress.completed).length;

  if (visitedCount === 0 && completedCount === 0) {
    return null;
  }

  const percent =
    totalPublishedLessons > 0
      ? Math.min(
          100,
          Math.round((completedCount / totalPublishedLessons) * 100),
        )
      : 0;

  return (
    <section className={styles.overallProgress} aria-label="Overall progress">
      <div className={styles.overallProgressHeader}>
        <span className={styles.overallProgressTitle}>
          {completedCount} of {totalPublishedLessons} lessons completed
        </span>
        <span className={styles.overallProgressMeta}>
          {visitedCount} {visitedCount === 1 ? "lesson" : "lessons"} explored ·{" "}
          {percent}%
        </span>
      </div>
      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label="Overall lesson completion"
        aria-valuenow={completedCount}
        aria-valuemin={0}
        aria-valuemax={totalPublishedLessons}
      >
        <span
          className={styles.progressFill}
          style={{ width: `${percent}%` }}
        />
      </div>
    </section>
  );
}

export function SavedLessonsSection() {
  const progress = useLearningProgress();
  const entries = Object.entries(progress.bookmarks).sort(
    (a, b) => b[1].savedAt - a[1].savedAt,
  );

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      className={styles.savedSection}
      aria-labelledby="saved-lessons-heading"
    >
      <div className={styles.savedHeader}>
        <div>
          <div className="eyebrow">Bookmarked</div>
          <h2 id="saved-lessons-heading" className={styles.savedHeading}>
            Saved lessons
          </h2>
        </div>
        <span className="micro">{entries.length} saved</span>
      </div>
      <ul className={styles.savedList}>
        {entries.map(([href, item]) => (
          <li key={href} className={styles.savedItem}>
            <Link href={href} className={styles.savedLink}>
              <span className={styles.savedTitle}>{item.title}</span>
              <span className={styles.savedChapter}>{item.chapterLabel}</span>
            </Link>
            <button
              type="button"
              className={styles.savedRemoveBtn}
              aria-label={`Remove ${item.title} from saved lessons`}
              onClick={() =>
                toggleBookmark(href, {
                  title: item.title,
                  chapterLabel: item.chapterLabel,
                  chapterHref: item.chapterHref,
                })
              }
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ChapterProgressBadge({ href }: { href: string }) {
  const progress = useLearningProgress();
  const target = normalizeChapterHref(href);
  const visitedInChapter = Object.values(progress.visited).filter(
    (item) => normalizeChapterHref(item.chapterHref) === target,
  );
  const exploredCount = visitedInChapter.length;
  const completedCount = visitedInChapter.filter((item) =>
    Boolean(progress.completed[item.href]),
  ).length;

  if (exploredCount === 0) {
    return null;
  }

  const totalLessons = chapterLessonCounts.get(target) ?? 0;
  const percent =
    totalLessons > 0
      ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
      : 0;

  return (
    <div className="card-progress">
      {completedCount > 0 && (
        <span className="pill completed">✓ {completedCount} completed</span>
      )}
      {exploredCount > completedCount && (
        <span className="pill explored">● {exploredCount} explored</span>
      )}
      {totalLessons > 0 && (
        <div
          className={styles.cardProgressTrack}
          role="progressbar"
          aria-label={`${completedCount} of ${totalLessons} lessons completed`}
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalLessons}
        >
          <span
            className={styles.cardProgressFill}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
