"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  CHECK_CORRECT_EVENT,
  markLessonCompleted,
  recordLessonVisit,
} from "../studio/progress";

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

    const onCheckCorrect = () => {
      markLessonCompleted(pathname, lesson);
    };
    window.addEventListener(CHECK_CORRECT_EVENT, onCheckCorrect);
    return () => {
      window.removeEventListener(CHECK_CORRECT_EVENT, onCheckCorrect);
    };
  }, [pathname, title, number, chapterLabel, chapterHref]);

  return null;
}
