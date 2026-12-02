import Link from "next/link";
import type { PathCard } from "./data";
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
      <div className="card-bottom">
        <span>{course.meta}</span>
        {href && <span aria-hidden="true">↗</span>}
      </div>
    </>
  );
  return href ? (
    <Link className={`card card-tone-${course.tone ?? "neutral"}`} href={href}>
      {content}
    </Link>
  ) : (
    <article
      className={`card coming-soon card-tone-${course.tone ?? "neutral"}`}
    >
      {content}
    </article>
  );
}
