"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordLessonVisit } from "../studio/progress";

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
    recordLessonVisit({
      href: pathname,
      title,
      number,
      chapterLabel,
      chapterHref,
    });
  }, [pathname, title, number, chapterLabel, chapterHref]);

  return null;
}
