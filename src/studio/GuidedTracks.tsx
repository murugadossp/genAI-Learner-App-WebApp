"use client";

import Link from "next/link";
import { useLearningProgress } from "./progress";
import { computeTrackProgress, guidedTracks } from "./tracks";
import styles from "./GuidedTracks.module.css";

export default function GuidedTracks() {
  const progress = useLearningProgress();

  return (
    <section
      id="tracks"
      className={styles.section}
      aria-labelledby="guided-tracks-heading"
    >
      <div className={styles.header}>
        <div>
          <div className="eyebrow">Curated pathways</div>
          <h2 id="guided-tracks-heading" className={styles.heading}>
            Guided learning tracks
          </h2>
        </div>
        <span className="micro">{guidedTracks.length} structured tracks</span>
      </div>

      <div className={styles.grid}>
        {guidedTracks.map((track) => {
          const summary = computeTrackProgress(track, progress);
          const ctaLabel = summary.isComplete
            ? "Review track"
            : summary.completedLessons > 0
              ? `Continue: ${summary.nextChapter.shortLabel}`
              : `Start: ${summary.nextChapter.shortLabel}`;

          return (
            <article
              key={track.id}
              className={styles.trackCard}
              data-track-id={track.id}
            >
              <div className={styles.cardTop}>
                <span className={styles.audienceTag}>{track.audience}</span>
                <span className={styles.chapterCount}>
                  {track.chapters.length} chapters
                </span>
              </div>

              <h3 className={styles.trackTitle}>{track.title}</h3>
              <p className={styles.trackDescription}>{track.description}</p>

              <div className={styles.progressBlock}>
                <div className={styles.progressMeta}>
                  <span className={styles.progressCount}>
                    {summary.completedLessons} of {summary.totalLessons} lessons
                  </span>
                  <span className={styles.progressPercent}>
                    {summary.percent}%
                  </span>
                </div>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`${track.title} progress`}
                  aria-valuenow={summary.completedLessons}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalLessons}
                >
                  <span
                    className={
                      summary.isComplete
                        ? `${styles.progressFill} ${styles.progressFillComplete}`
                        : styles.progressFill
                    }
                    style={{ width: `${summary.percent}%` }}
                  />
                </div>
              </div>

              <ol
                className={styles.chapterList}
                aria-label={`${track.title} chapters`}
              >
                {summary.chapters.map((chapter, index) => (
                  <li key={chapter.id} className={styles.chapterItem}>
                    <Link
                      href={chapter.href}
                      className={
                        chapter.isComplete
                          ? `${styles.chapterChip} ${styles.chapterChipComplete}`
                          : styles.chapterChip
                      }
                    >
                      <span className={styles.chapterStep} aria-hidden="true">
                        {chapter.isComplete ? "✓" : index + 1}
                      </span>
                      <span>{chapter.shortLabel}</span>
                    </Link>
                  </li>
                ))}
              </ol>

              <div className={styles.cardFooter}>
                <Link
                  href={summary.nextChapter.href}
                  className={styles.trackCta}
                >
                  <span>{ctaLabel}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
