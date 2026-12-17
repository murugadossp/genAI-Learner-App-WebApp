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
    alt: "Photorealistic operations monitor showing a calm blue baseline curve spiking sharply into an amber-red overload peak in a modern data center.",
  },
  {
    id: "clustering",
    tabLabel: "k-NN & k-Means",
    badge: "Use Euclidean · Tabular & physical data",
    badgeTone: "euclidean",
    title: "Tabular & spatial clustering (k-NN & k-Means)",
    intuition:
      "For physical or tabular measurements—like housing size and price, GPS locations, or customer spend and visits—being twice as large genuinely belongs in a different group.",
    metricRule:
      "Use Euclidean distance for tabular measurements. (For text embeddings, k-NN and k-Means switch to cosine similarity or unit-normalized Spherical k-Means.)",
    image: euclidClusteringImg,
    alt: "Aerial architectural photograph showing two clearly distinct residential clusters separated by a green park: compact cottages on one side and large estates on the other.",
  },
  {
    id: "text-rag",
    tabLabel: "Text & RAG",
    badge: "Use Cosine · Direction matters",
    badgeTone: "cosine",
    title: "Text search, RAG & document clustering",
    intuition:
      "A short 6-word query and a long reference article can point in the exact same topic direction (θ = 0°), even though the longer text produces a much longer raw vector.",
    metricRule:
      "Use cosine similarity so document length never penalizes a strong topical match.",
    image: cosineTextSearchImg,
    alt: "Warm wooden study desk with a small blank index card beside a thick open hardcover book, illuminated by parallel beams of morning sunlight streaming in the same direction.",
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
