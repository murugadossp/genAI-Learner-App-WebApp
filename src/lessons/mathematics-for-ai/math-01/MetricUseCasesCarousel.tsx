"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import cosineTextSearchImg from "./images/cosine-text-search.webp";
import euclidAnomalyImg from "./images/euclid-anomaly.webp";
import euclidClusteringImg from "./images/euclid-clustering.webp";
import euclidVisionImg from "./images/euclid-vision-embeddings.webp";
import styles from "./lesson.module.css";

type Slide = {
  id: string;
  tabLabel: string;
  badge: string;
  badgeTone: "euclidean" | "cosine" | "both";
  title: string;
  intuition: string;
  metricRule: string;
  image: StaticImageData;
  alt: string;
};

const SLIDES: Slide[] = [
  {
    id: "anomaly",
    tabLabel: "Anomaly detection",
    badge: "Use Euclidean · Size matters",
    badgeTone: "euclidean",
    title: "Anomaly & fraud detection",
    intuition:
      "A server jumping from normal (30% CPU, 40% RAM) to an overloaded spike (60% CPU, 80% RAM) keeps the exact same ratio—so cosine similarity still reads 1.00 and misses the alert.",
    metricRule:
      "Euclidean distance spots the large straight-line jump (d = 50) immediately whenever absolute intensity or spend matters.",
    image: euclidAnomalyImg,
    alt: "Photorealistic cloud-monitoring display showing a 2D scatter plot with CPU percent on the X-axis and RAM percent on the Y-axis, plotting Normal (30%, 40%) and Spike (60%, 80%) connected by a dashed gap labeled d equals 50.",
  },
  {
    id: "clustering",
    tabLabel: "k-NN & k-Means",
    badge: "Use Euclidean · Tabular & physical data",
    badgeTone: "euclidean",
    title: "Tabular & spatial clustering (k-NN & k-Means)",
    intuition:
      "A cluster is a tight group of nearby points. Plot each house as (floor area, price): a starter cottage at (1,000 sq ft, $200k) lands in Cluster A, while a large estate at (2,000 sq ft, $400k) lands in Cluster B—twice as big genuinely belongs in a different group.",
    metricRule:
      "Use Euclidean distance whenever actual size or physical measurements define the cluster.",
    image: euclidClusteringImg,
    alt: "Aerial architectural photograph with glowing cluster rings: Cluster A encloses small cottages on the left, Cluster B encloses large modern estates on the right, connected by a dashed arrow labeled Euclidean Distance.",
  },
  {
    id: "text-rag",
    tabLabel: "Text & RAG",
    badge: "Use Cosine · Direction matters",
    badgeTone: "cosine",
    title: "Text search, RAG & document clustering",
    intuition:
      'Suppose you search "How do rockets land?" (4 words) against a 120-word textbook paragraph explaining reusable boosters and vertical touchdown. Even though the paragraph is 30× longer, both point along the same topic ray (cos ≈ 0.96), while an unrelated cooking paragraph points sideways (cos ≈ 0).',
    metricRule:
      "Use cosine similarity for text search, RAG, and document clustering (including Spherical k-Means) so text length never penalizes a topical match.",
    image: cosineTextSearchImg,
    alt: 'Minimalist wooden desk with an index card reading Query: "How do rockets land?" connected by a glowing golden arrow labeled Same topic cos equals 0.96 to an open space-engineering textbook labeled 120-word paragraph on reusable boosters, while a closed cookbook sits at 90 degrees along a faint gray arrow labeled Sourdough recipe cos equals 0.04.',
  },
  {
    id: "vision",
    tabLabel: "Face & vision",
    badge: "Euclidean & Cosine agree · Unit length = 1",
    badgeTone: "both",
    title: "Face recognition & unit-normalized embeddings",
    intuition:
      "Vision models trained with triplet or contrastive loss (like FaceNet) pull photos of the same person into tight neighborhoods and push different people far apart.",
    metricRule:
      "When an embedding model normalizes every vector to length 1, Euclidean distance and cosine similarity always produce the exact same ranking.",
    image: euclidVisionImg,
    alt: "Bright photography studio tabletop showing three portraits of the same person grouped tightly inside a glowing ring, separated from portraits of another person in a distant ring.",
  },
];

export function MetricUseCasesCarousel() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const total = SLIDES.length;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  const badgeClass =
    slide.badgeTone === "euclidean"
      ? styles.carouselBadgeEuclid
      : slide.badgeTone === "cosine"
        ? styles.carouselBadgeCosine
        : styles.carouselBadgeBoth;

  return (
    <div
      className={styles.carousel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Where Euclidean distance and cosine similarity are used in AI"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      <div className={styles.carouselTop}>
        <div>
          <div className={styles.carouselEyebrow}>
            Real-world AI guide · Slide {index + 1} of {total}
          </div>
          <div className={styles.carouselHeading}>
            Where each metric is used in AI
          </div>
        </div>
        <div
          className={styles.carouselTabs}
          role="tablist"
          aria-label="Choose an AI use case"
        >
          {SLIDES.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              className={`${styles.carouselTab} ${i === index ? styles.carouselTabActive : ""}`}
              onClick={() => setIndex(i)}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.carouselStage}>
        <div className={styles.carouselMedia}>
          <Image
            src={slide.image}
            alt={slide.alt}
            sizes="(max-width: 820px) 100vw, 720px"
            className={styles.carouselImg}
          />
        </div>

        <div className={styles.carouselBody}>
          <span className={`${styles.carouselBadge} ${badgeClass}`}>
            {slide.badge}
          </span>
          <h3 className={styles.carouselTitle}>{slide.title}</h3>
          <p className={styles.carouselText}>{slide.intuition}</p>
          <p className={styles.carouselRule}>
            <strong>What to use:</strong> {slide.metricRule}
          </p>
        </div>
      </div>

      <div className={styles.carouselControls}>
        <button
          type="button"
          className={styles.carouselNavBtn}
          onClick={prev}
          aria-label="Previous AI use case"
        >
          ← Previous
        </button>

        <div className={styles.carouselDots} aria-hidden="true">
          {SLIDES.map((item, i) => (
            <span
              key={item.id}
              className={`${styles.carouselDot} ${i === index ? styles.carouselDotActive : ""}`}
            />
          ))}
        </div>

        <button
          type="button"
          className={styles.carouselNavBtn}
          onClick={next}
          aria-label="Next AI use case"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
