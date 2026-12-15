"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import lessonNav from "../data/lesson-nav.json";
import {
  isLessonBookmarked,
  normalizeHref,
  toggleBookmark,
  toggleLessonCompleted,
  useLearningProgress,
} from "../studio/progress";
import styles from "../studio/Dashboard.module.css";

type NavLink = {
  href: string;
  title: string;
};

type LessonNavEntry = {
  prev: NavLink | null;
  next: NavLink | null;
};

const navByPath: Record<string, LessonNavEntry> = lessonNav;

export function LessonNav({
  chapterHref,
  chapterLabel,
  lessonTitle,
  lessonNumber,
  lessonChapterLabel,
}: {
  chapterHref: string;
  chapterLabel: string;
  lessonTitle?: string;
  lessonNumber?: string;
  lessonChapterLabel?: string;
}) {
  const pathname = normalizeHref(usePathname() ?? "");
  const progress = useLearningProgress();
  const entry = navByPath[pathname];
  const prev = entry?.prev ?? null;
  const next = entry?.next ?? null;
  const isLessonRoute = pathname.startsWith("/learn/");
  const isCompleted = isLessonRoute && Boolean(progress.completed[pathname]);
  const isBookmarked = isLessonRoute && isLessonBookmarked(progress, pathname);

  const handleToggleBookmark = () => {
    if (!isLessonRoute) {
      return;
    }
    toggleBookmark(pathname, {
      title: lessonTitle ?? pathname,
      chapterLabel: lessonChapterLabel ?? chapterLabel,
      chapterHref,
    });
  };

  const handleToggleComplete = () => {
    if (!isLessonRoute) {
      return;
    }
    toggleLessonCompleted(
      pathname,
      lessonTitle && lessonNumber
        ? {
            href: pathname,
            title: lessonTitle,
            number: lessonNumber,
            chapterLabel: lessonChapterLabel ?? chapterLabel,
            chapterHref,
          }
        : undefined,
    );
  };

  return (
    <nav
      className="end-lesson lesson-footer-nav"
      aria-label="Lesson navigation"
    >
      {(prev || next) && (
        <div className="lesson-nav-links">
          {prev && (
            <Link className="lesson-nav-card lesson-nav-prev" href={prev.href}>
              <span className="lesson-nav-dir">← Previous</span>
              <span className="lesson-nav-title">{prev.title}</span>
            </Link>
          )}
          {next && (
            <Link className="lesson-nav-card lesson-nav-next" href={next.href}>
              <span className="lesson-nav-dir">Next →</span>
              <span className="lesson-nav-title">{next.title}</span>
            </Link>
          )}
        </div>
      )}
      <div className="lesson-nav-overview">
        <Link className="text-link" href={chapterHref}>
          ← Back to {chapterLabel}
        </Link>
        {isLessonRoute && (
          <div className={styles.lessonFooterActions}>
            <button
              type="button"
              className={
                isBookmarked
                  ? `${styles.bookmarkToggle} ${styles.bookmarkSaved}`
                  : styles.bookmarkToggle
              }
              aria-pressed={isBookmarked}
              onClick={handleToggleBookmark}
            >
              {isBookmarked ? "★ Saved" : "Save"}
            </button>
            <button
              type="button"
              className={
                isCompleted
                  ? "lesson-complete-toggle is-completed"
                  : "lesson-complete-toggle"
              }
              aria-pressed={isCompleted}
              onClick={handleToggleComplete}
            >
              {isCompleted ? "✓ Completed" : "Mark complete"}
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
