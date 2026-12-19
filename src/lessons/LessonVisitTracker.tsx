"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "../lib/analytics";
import {
  CHECK_CORRECT_EVENT,
  markLessonCompleted,
  recordLessonVisit,
} from "../studio/progress";

const LEARN_PATH_RE = /^\/learn\/([^/]+)\/([^/]+)/;

export function LessonVisitTracker({
  title,
  number,
  chapterLabel,
  chapterHref,
}: {
  title: string;
  number: string;
  chapterLabel: string;
  chapterHref: string;
}) {
  const pathname = usePathname();
  const viewedPathRef = useRef<string | null>(null);
  const completedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname?.startsWith("/learn/")) {
      return;
    }
    const lesson = {
      href: pathname,
      title,
      number,
      chapterLabel,
      chapterHref,
    };
    recordLessonVisit(lesson);

    const match = LEARN_PATH_RE.exec(pathname);
    const moduleSlug = match?.[1];
    const lessonId = match?.[2];

    if (viewedPathRef.current !== pathname) {
      viewedPathRef.current = pathname;
      trackEvent("lesson_view", { module: moduleSlug, lessonId, title });
    }

    const onCheckCorrect = () => {
      markLessonCompleted(pathname, lesson);
      if (completedPathRef.current !== pathname) {
        completedPathRef.current = pathname;
        trackEvent("lesson_completed", {
          module: moduleSlug,
          lessonId,
          title,
        });
      }
    };
    window.addEventListener(CHECK_CORRECT_EVENT, onCheckCorrect);
    return () => {
      window.removeEventListener(CHECK_CORRECT_EVENT, onCheckCorrect);
    };
  }, [pathname, title, number, chapterLabel, chapterHref]);

  return null;
}
