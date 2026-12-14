"use client";
import Link from "next/link";
import { useLearningProgress } from "./progress";

export function ResumeCard({ defaultHref }: { defaultHref: string }) {
  const progress = useLearningProgress();
  const lastLesson = progress.lastLesson;

  if (lastLesson) {
    return (
      <div className="resume">
        <div>
          <div className="eyebrow">
            Continue learning · {lastLesson.chapterLabel}
          </div>
          <h2>{lastLesson.title}</h2>
          <p className="muted">
            Lesson {lastLesson.number} · Pick up where you left off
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
  const visitedCount = Object.keys(progress.visited).length;

  return (
    <div className="sidebar-note">
      <strong>Your next “aha” awaits.</strong>
      <p>Small steps add up to a clearer picture.</p>
      <span className={visitedCount > 0 ? "pill explored" : "pill"}>
        {visitedCount > 0
          ? `${visitedCount} ${visitedCount === 1 ? "lesson" : "lessons"} explored`
          : "Saved on this device"}
      </span>
    </div>
  );
}

export function ExploredBadge({ href }: { href: string }) {
  const progress = useLearningProgress();
  const normalizedHref = href.replace(/\/+$/, "");

  if (!progress.visited[normalizedHref]) {
    return null;
  }

  return <span className="pill explored">Explored</span>;
}

function normalizeChapterHref(href: string): string {
  const trimmed = href.replace(/\/+$/, "");
  return trimmed === "/course" ? "/course/chapter-2" : trimmed;
}

export function ChapterProgressBadge({ href }: { href: string }) {
  const progress = useLearningProgress();
  const target = normalizeChapterHref(href);
  const count = Object.values(progress.visited).filter(
    (item) => normalizeChapterHref(item.chapterHref) === target,
  ).length;

  if (count === 0) {
    return null;
  }

  return (
    <div className="card-progress">
      <span className="pill explored">● {count} explored</span>
    </div>
  );
}
