import Link from "next/link";
import Shell from "../studio/Shell";
import { ShareLink } from "../studio/ShareLink";
import { lessonInfo, pageMetadata } from "../studio/metadata";
import { labPath, labs, type Lab } from "./labs";
import styles from "./LabPage.module.css";

export function labMetadata(lab: Lab) {
  const { title, description } = lab;
  return pageMetadata({ title, description, path: labPath(lab) }, "website");
}

// A standalone page around one lesson's lab: the interactive part first, then
// a short explanation (children) and the way into the full lesson.
export function LabPage({
  lab,
  interactive,
  wide = false,
  children,
}: {
  lab: Lab;
  interactive: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const lesson = lessonInfo(lab.lesson);
  return (
    <Shell>
      <div className="lesson-shell">
        <article className={`article ${styles.page}`}>
          <div className="eyebrow">
            Interactive lab / {lesson.chapter.title}
          </div>
          <h1>{lab.title}</h1>
          <p className="lead">{lab.description}</p>
          <section
            aria-label="Interactive lab"
            className={wide ? styles.wide : undefined}
          >
            {interactive}
          </section>
          <section>
            <h2>What you are seeing</h2>
            {children}
          </section>
          <section className={styles.next}>
            <h2>Go deeper in the full lesson</h2>
            <p>
              “{lesson.title}” is a free lesson in {lesson.chapter.title}. No
              sign-up needed.
            </p>
            <Link className="button" href={lesson.path}>
              Open the full lesson <span aria-hidden="true">→</span>
            </Link>
          </section>
          <ShareLink title={lab.title} label="Share this lab" />
          <section>
            <h2>More labs</h2>
            <ul className={styles.more}>
              {labs
                .filter((item) => item !== lab)
                .map((item) => (
                  <li key={item.slug}>
                    <Link className="text-link" href={labPath(item)}>
                      {item.title} <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        </article>
      </div>
    </Shell>
  );
}
