import Link from "next/link";
import type { PathCard } from "./data";
import { ChapterProgressBadge } from "./ResumeCard";
export function Card({ course }: { course: PathCard }) {
  const href = course.href;
  const content = (
    <>
      <div className="card-top">
        <span className="course-icon" aria-hidden="true">
          {course.icon}
        </span>
        <span className="pill">{href ? course.level : "Coming soon"}</span>
      </div>
      <h3>{course.title}</h3>
      <p>{course.body}</p>
      {href && <ChapterProgressBadge href={href} />}
    </>
  );
  return href ? (
    <Link className="card" href={href}>
      {content}
    </Link>
  ) : (
    <article className="card coming-soon">{content}</article>
  );
}
