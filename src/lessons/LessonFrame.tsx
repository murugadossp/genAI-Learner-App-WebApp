import Link from "next/link";
import Shell from "../studio/Shell";
import { ShareLink } from "../studio/ShareLink";
import { LessonNav } from "./LessonNav";
import { LessonVisitTracker } from "./LessonVisitTracker";
export function LessonFrame({
  number,
  title,
  lead,
  children,
  embedded = false,
  toolbar,
  footer = true,
  chapter = { label: "How GenAI works", href: "/course" },
  chapterLabel,
  courseHref,
  courseLabel,
}: {
  number: string;
  title: string;
  lead: string;
  children: React.ReactNode;
  embedded?: boolean;
  toolbar?: React.ReactNode;
  footer?: boolean;
  chapter?: { label: string; href: string };
  chapterLabel?: string;
  courseHref?: string;
  courseLabel?: string;
}) {
  const activeChapter = {
    label: chapterLabel ?? chapter.label,
    href: courseHref ?? chapter.href,
  };
  const backLabel =
    courseLabel && courseLabel !== "Learning path"
      ? courseLabel
      : activeChapter.label || "the learning path";
  const body = (
    <div className="lesson-shell">
      <div className="lesson-toolbar">
        <Link className="text-link" href={activeChapter.href}>
          ← {courseLabel ?? "Learning path"}
        </Link>
        {toolbar ?? (
          <Link className="text-link" href={activeChapter.href}>
            Chapter contents
          </Link>
        )}
      </div>
      <article className="article">
        <div className="eyebrow">
          {activeChapter.label} / Lesson {number}
        </div>
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        <div className="lesson-meta">
          <span>Concept + interactive lab</span>
          <span>Beginner friendly</span>
        </div>
        {children}
        <ShareLink title={title} label="Share this lesson" />
        {footer && (
          <LessonNav
            chapterHref={activeChapter.href}
            chapterLabel={backLabel}
            lessonTitle={title}
            lessonNumber={number}
            lessonChapterLabel={activeChapter.label}
          />
        )}
      </article>
    </div>
  );
  return embedded ? (
    body
  ) : (
    <Shell>
      <LessonVisitTracker
        title={title}
        number={number}
        chapterLabel={activeChapter.label}
        chapterHref={activeChapter.href}
      />
      {body}
    </Shell>
  );
}
