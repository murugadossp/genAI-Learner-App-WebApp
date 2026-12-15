"use client";
import Link from "next/link";
import { useState } from "react";
import {
  normalizeChapterHref,
  normalizeHref,
  resetProgress,
  useLearningProgress,
} from "./progress";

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
          <Link className="button" href={lastLesson.href}>
            Continue lesson <span>→</span>
          </Link>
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
        <Link className="button" href={defaultHref}>
          Start lesson <span>→</span>
        </Link>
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
  const hasProgress = visitedCount > 0 || completedCount > 0;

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

  return (
    <div className="card-progress">
      {completedCount > 0 && (
        <span className="pill completed">✓ {completedCount} completed</span>
      )}
      {exploredCount > completedCount && (
        <span className="pill explored">● {exploredCount} explored</span>
      )}
    </div>
  );
}
