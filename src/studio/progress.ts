"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "genai-learner-progress-v1";
const PROGRESS_EVENT = "genai-learner-progress-change";
export const CHECK_CORRECT_EVENT = "genai-learner-check-correct";

export type VisitedLesson = {
  href: string;
  title: string;
  number: string;
  chapterLabel: string;
  chapterHref: string;
  visitedAt: number;
};

export type BookmarkedLesson = {
  title: string;
  chapterLabel: string;
  chapterHref: string;
  savedAt: number;
};

export type LearningProgress = {
  lastLesson: VisitedLesson | null;
  visited: Record<string, VisitedLesson>;
  completed: Record<string, number>;
  bookmarks: Record<string, BookmarkedLesson>;
};

const EMPTY_PROGRESS: LearningProgress = {
  lastLesson: null,
  visited: {},
  completed: {},
  bookmarks: {},
};

export function normalizeHref(href: string): string {
  return href.replace(/\/+$/, "");
}

export function normalizeChapterHref(href: string): string {
  const trimmed = normalizeHref(href);
  return trimmed === "/course" ? "/course/chapter-2" : trimmed;
}

function isVisitedLesson(value: unknown): value is VisitedLesson {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.href === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.number === "string" &&
    typeof candidate.chapterLabel === "string" &&
    typeof candidate.chapterHref === "string" &&
    typeof candidate.visitedAt === "number"
  );
}

function isBookmarkedLesson(value: unknown): value is BookmarkedLesson {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.title === "string" &&
    typeof candidate.chapterLabel === "string" &&
    typeof candidate.chapterHref === "string" &&
    typeof candidate.savedAt === "number" &&
    Number.isFinite(candidate.savedAt)
  );
}

export function readProgress(): LearningProgress {
  if (typeof window === "undefined") {
    return EMPTY_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_PROGRESS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return EMPTY_PROGRESS;
    }
    const data = parsed as Record<string, unknown>;
    const visited: Record<string, VisitedLesson> = {};
    if (data.visited && typeof data.visited === "object") {
      for (const [key, value] of Object.entries(
        data.visited as Record<string, unknown>,
      )) {
        if (isVisitedLesson(value)) {
          visited[normalizeHref(key)] = {
            ...value,
            href: normalizeHref(value.href),
          };
        }
      }
    }
    const completed: Record<string, number> = {};
    if (data.completed && typeof data.completed === "object") {
      for (const [key, value] of Object.entries(
        data.completed as Record<string, unknown>,
      )) {
        if (typeof value === "number" && Number.isFinite(value)) {
          completed[normalizeHref(key)] = value;
        }
      }
    }
    const bookmarks: Record<string, BookmarkedLesson> = {};
    if (data.bookmarks && typeof data.bookmarks === "object") {
      for (const [key, value] of Object.entries(
        data.bookmarks as Record<string, unknown>,
      )) {
        if (isBookmarkedLesson(value)) {
          bookmarks[normalizeHref(key)] = { ...value };
        }
      }
    }
    const lastLesson = isVisitedLesson(data.lastLesson)
      ? {
          ...data.lastLesson,
          href: normalizeHref(data.lastLesson.href),
        }
      : null;
    return { lastLesson, visited, completed, bookmarks };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function writeProgress(next: LearningProgress): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    } catch {
      // Ignore storage quota or private browsing restrictions.
    }
  }
}

export function recordLessonVisit(
  lesson: Omit<VisitedLesson, "visitedAt">,
): LearningProgress {
  const normalizedHref = normalizeHref(lesson.href);
  const entry: VisitedLesson = {
    ...lesson,
    href: normalizedHref,
    visitedAt: Date.now(),
  };
  const current = readProgress();
  const next: LearningProgress = {
    lastLesson: entry,
    visited: {
      ...current.visited,
      [normalizedHref]: entry,
    },
    completed: current.completed,
    bookmarks: current.bookmarks,
  };
  writeProgress(next);
  return next;
}

export function markLessonCompleted(
  href: string,
  lesson?: Omit<VisitedLesson, "visitedAt">,
): LearningProgress {
  const normalizedHref = normalizeHref(href);
  const now = Date.now();
  const current = readProgress();
  const visited = { ...current.visited };
  let lastLesson = current.lastLesson;

  if (!visited[normalizedHref] && lesson) {
    const entry: VisitedLesson = {
      ...lesson,
      href: normalizedHref,
      visitedAt: now,
    };
    visited[normalizedHref] = entry;
    lastLesson = lastLesson ?? entry;
  }

  const next: LearningProgress = {
    lastLesson,
    visited,
    completed: {
      ...current.completed,
      [normalizedHref]: current.completed[normalizedHref] ?? now,
    },
    bookmarks: current.bookmarks,
  };
  writeProgress(next);
  return next;
}

export function unmarkLessonCompleted(href: string): LearningProgress {
  const normalizedHref = normalizeHref(href);
  const current = readProgress();
  if (!(normalizedHref in current.completed)) {
    return current;
  }
  const completed = { ...current.completed };
  delete completed[normalizedHref];
  const next: LearningProgress = {
    ...current,
    completed,
  };
  writeProgress(next);
  return next;
}

export function toggleLessonCompleted(
  href: string,
  lesson?: Omit<VisitedLesson, "visitedAt">,
): LearningProgress {
  const normalizedHref = normalizeHref(href);
  const current = readProgress();
  if (normalizedHref in current.completed) {
    return unmarkLessonCompleted(normalizedHref);
  }
  return markLessonCompleted(normalizedHref, lesson);
}

export function toggleBookmark(
  href: string,
  lesson: Omit<BookmarkedLesson, "savedAt">,
): LearningProgress {
  const normalizedHref = normalizeHref(href);
  const current = readProgress();
  const bookmarks = { ...current.bookmarks };
  if (normalizedHref in bookmarks) {
    delete bookmarks[normalizedHref];
  } else {
    bookmarks[normalizedHref] = {
      ...lesson,
      savedAt: Date.now(),
    };
  }
  const next: LearningProgress = {
    ...current,
    bookmarks,
  };
  writeProgress(next);
  return next;
}

export function isLessonBookmarked(
  progress: LearningProgress,
  href: string,
): boolean {
  return Boolean(progress.bookmarks[normalizeHref(href)]);
}

export function resetProgress(): LearningProgress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    } catch {
      // Ignore storage quota or private browsing restrictions.
    }
  }
  return EMPTY_PROGRESS;
}

export function useLearningProgress(): LearningProgress {
  const [progress, setProgress] = useState<LearningProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    const sync = () => {
      setProgress(readProgress());
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) {
        sync();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(PROGRESS_EVENT, sync);
    };
  }, []);

  return progress;
}
