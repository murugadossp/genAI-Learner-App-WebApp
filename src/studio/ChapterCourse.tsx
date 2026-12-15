import Link from "next/link";
import webLessons from "../data/web-lessons.json";
import Shell from "./Shell";
import { ExploredBadge } from "./ResumeCard";
import curriculum from "../data/curriculum/curriculum.json";
const availableLessons: { module: string; lessonId: string }[] = webLessons;
export type ChapterCopy = {
  chapterId?: number | string;
  module?: string;
  title?: string;
  lessons?: { slug: string; title: string }[];
  sectionLabel?: string;
  summaryTitle?: string;
  icon?: string;
  eyebrow: string;
  subtitle: string;
  callout: string;
  asideTitle: string;
  outcomes: string[];
  startHref: string;
};
export default function ChapterCourse({ copy }: { copy: ChapterCopy }) {
  const chapter =
    copy.chapterId !== undefined
      ? curriculum.chapters.find((item) => item.id === copy.chapterId)
      : undefined;
  const title = copy.title ?? chapter?.title ?? "";
  const lessons = copy.lessons ?? chapter?.lessons ?? [];
  const summaryTitle =
    copy.summaryTitle ??
    (copy.chapterId !== undefined
      ? `${String(copy.chapterId).padStart(2, "0")} \u00a0 ${title}`
      : title);
  const moduleKey = copy.module ?? "genai-basics";
  return (
    <Shell>
      <div className="container">
        <div className="page-heading">
          <div className="eyebrow">{copy.eyebrow}</div>
          <h1>{title}</h1>
          <p className="muted">{copy.subtitle}</p>
        </div>
        <div className="course-layout">
          <div>
            <div className="callout">{copy.callout}</div>
            <div className="section-head course-section-head">
              <h2 className="course-section-title">Your learning path</h2>
              <span className="micro">
                {copy.sectionLabel ?? "Chapter preview"}
              </span>
            </div>
            <details className="chapter" open>
              <summary>{summaryTitle}</summary>
              {lessons.map((lesson) =>
                availableLessons.some(
                  (item) =>
                    item.module === moduleKey && item.lessonId === lesson.slug,
                ) ? (
                  <Link
                    className="lesson-row selected"
                    href={`/learn/${moduleKey}/${lesson.slug}`}
                    key={lesson.slug}
                  >
                    <span aria-hidden="true">◉</span>
                    <span>{lesson.title}</span>
                    <ExploredBadge
                      href={`/learn/${moduleKey}/${lesson.slug}`}
                    />
                    <span className="duration">Open lesson →</span>
                  </Link>
                ) : (
                  <div className="lesson-row" key={lesson.slug}>
                    <span aria-hidden="true">○</span>
                    <span>{lesson.title}</span>
                    <span className="duration">Not yet available on web</span>
                  </div>
                ),
              )}
            </details>
            <p className="micro">
              Chapter and lesson titles come from the shared curriculum. Web
              lessons are authored independently of mobile.
            </p>
          </div>
          <aside className="card aside-card" aria-label="Chapter outcomes">
            <span className="course-icon" aria-hidden="true">
              {copy.icon ?? "▥"}
            </span>
            <h2 className="aside-title">{copy.asideTitle}</h2>
            <p>By the end, you should be able to:</p>
            <ul>
              {copy.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
            <Link className="button" href={copy.startHref}>
              Start lesson →
            </Link>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
