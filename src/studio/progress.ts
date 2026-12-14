"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "genai-learner-progress-v1";
const PROGRESS_EVENT = "genai-learner-progress-change";

export type VisitedLesson = {
  href: string;
  title: string;
  number: string;
  chapterLabel: string;
  chapterHref: string;
  visitedAt: number;
};

export type LearningProgress = {
  lastLesson: VisitedLesson | null;
  visited: Record<string, VisitedLesson>;
};

const EMPTY_PROGRESS: LearningProgress = {
  lastLesson: null,
  visited: {},
};

function normalizeHref(href: string): string {
  return href.replace(/\/+$/, "");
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
    const lastLesson = isVisitedLesson(data.lastLesson)
      ? {
          ...data.lastLesson,
          href: normalizeHref(data.lastLesson.href),
        }
      : null;
    return { lastLesson, visited };
  } catch {
    return EMPTY_PROGRESS;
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
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    } catch {
      // Ignore storage quota or private browsing restrictions.
    }
  }
  return next;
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
