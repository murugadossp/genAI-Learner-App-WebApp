"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import cosineTextSearchImg from "./images/cosine-text-search.webp";
import euclidAnomalyImg from "./images/euclid-anomaly.webp";
import euclidClusteringImg from "./images/euclid-clustering.webp";
import euclidVisionImg from "./images/euclid-vision-embeddings.webp";
import knnCosineImg from "./images/knn-cosine.webp";
import knnEuclidImg from "./images/knn-euclidean.webp";
import styles from "./lesson.module.css";

type TableRow = {
  cells: string[];
  shade: "clusterA" | "clusterB" | "muted";
};

type SlideTable = {
  caption: string;
  headers: string[];
  rows: TableRow[];
};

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
  table?: SlideTable;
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
      "Use Euclidean distance whenever absolute intensity, load, or spend matters—it spots the d = 50 jump immediately.",
    image: euclidAnomalyImg,
    alt: "Photorealistic cloud-monitoring display showing a 2D scatter plot with CPU percent on the X-axis and RAM percent on the Y-axis, plotting Normal (30%, 40%) and Spike (60%, 80%) connected by a dashed gap labeled d equals 50.",
  },
  {
    id: "kmeans",
    tabLabel: "k-Means",
    badge: "Use Euclidean · Group unlabeled rows",
    badgeTone: "euclidean",
    title: "k-Means clustering (tabular data)",
    intuition:
      "k-Means has no labels up front—it groups nearby rows into tight clusters automatically. Plot each house as (floor area, price): a cottage at (1,000 sq ft, $200k) and an estate at (2,000 sq ft, $400k) share the same ratio, yet twice as big genuinely belongs in a different cluster.",
    metricRule:
      "Use Euclidean distance for tabular k-Means so actual size separates Cluster A from Cluster B.",
    image: euclidClusteringImg,
    alt: "Aerial architectural photograph with glowing cluster rings: Cluster A encloses small cottages on the left, Cluster B encloses large modern estates on the right, connected by a dashed arrow labeled Euclidean Distance.",
    table: {
      caption:
        "Shaded rows show how k-Means splits unlabeled housing rows into two Euclidean clusters.",
      headers: ["House", "Floor area", "Price", "Assigned cluster"],
      rows: [
        {
          cells: ["Cottage 1", "950 sq ft", "$190k", "Cluster A · Small"],
          shade: "clusterA",
        },
        {
          cells: ["Cottage 2", "1,000 sq ft", "$200k", "Cluster A · Small"],
          shade: "clusterA",
        },
        {
          cells: ["Estate 1", "2,000 sq ft", "$400k", "Cluster B · Large"],
          shade: "clusterB",
        },
        {
          cells: ["Estate 2", "2,200 sq ft", "$430k", "Cluster B · Large"],
          shade: "clusterB",
        },
      ],
    },
  },
  {
    id: "knn-euclid",
    tabLabel: "k-NN (Euclidean)",
    badge: "Use Euclidean · Nearest labeled rows",
    badgeTone: "euclidean",
    title: "k-NN classification (tabular data)",
    intuition:
      "Unlike k-Means, k-NN starts with labeled examples. When a new house arrives at (1,050 sq ft, $210k), k-NN measures Euclidean distance to every known house, picks the k = 3 closest neighbors, and lets them vote—whichever label appears most often wins (e.g., 2 Starter Homes vs. 1 Mid-size predicts Starter Home; here all 3 of 3 are Starter Homes).",
    metricRule:
      "Use Euclidean k-NN when classifying tabular records where physical scale matters—an odd k (like 3 or 5) helps avoid tie votes.",
    image: knnEuclidImg,
    alt: "Real-estate desk with an architectural map showing a glowing amber pin for a new house at 1,050 sq ft and $210k connected by three straight glowing teal lines to its three closest starter-home neighbors.",
    table: {
      caption:
        "Shaded rows highlight the k = 3 closest neighbors to New House (1,050 sq ft, $210k).",
      headers: ["Known house", "Floor area", "Price", "Label"],
      rows: [
        {
          cells: [
            "Neighbor 1 (nearest)",
            "1,000 sq ft",
            "$200k",
            "Starter Home",
          ],
          shade: "clusterA",
        },
        {
          cells: ["Neighbor 2", "1,100 sq ft", "$215k", "Starter Home"],
          shade: "clusterA",
        },
        {
          cells: ["Neighbor 3", "950 sq ft", "$190k", "Starter Home"],
          shade: "clusterA",
        },
        {
          cells: [
            "Distant listing (ignored)",
            "2,000 sq ft",
            "$400k",
            "Large Estate",
          ],
          shade: "muted",
        },
      ],
    },
  },
  {
    id: "text-cosine",
    tabLabel: "Text search (RAG)",
    badge: "Use Cosine · RAG & direction over length",
    badgeTone: "cosine",
    title: "Text search (RAG): matching a short query to a long paragraph",
    intuition:
      'Start with one comparison: you search "How do rockets land?" (4 words) against a 120-word paragraph explaining reusable boosters. Even though the paragraph is 30× longer, both point in nearly the same topic direction (cos = 0.96), while an unrelated sourdough recipe points sideways (cos = 0.04).',
    metricRule:
      "Use cosine similarity for text so a long answer is never penalized for having more words than your short question.",
    image: cosineTextSearchImg,
    alt: 'Minimalist wooden desk with an index card reading Query: "How do rockets land?" connected by a glowing golden arrow labeled Same topic cos equals 0.96 to an open space-engineering textbook labeled 120-word paragraph on reusable boosters, while a closed cookbook sits sideways along a faint gray arrow labeled Sourdough recipe cos equals 0.04.',
  },
  {
    id: "knn-cosine",
    tabLabel: "k-NN (Cosine)",
    badge: "Use Cosine · Pick top-k passages",
    badgeTone: "cosine",
    title: "k-NN in RAG: choosing how many passages (k) to retrieve",
    intuition:
      "Once cosine can score one passage, a RAG system scales that to thousands of stored chunks using k-NN: it scores every chunk by cosine similarity and grabs the k closest-angle matches—for example, setting k = 3 hands the LLM the top 3 most relevant paragraphs as context.",
    metricRule:
      "Use cosine k-NN in vector databases when you want to choose k—how many top-matching passages to retrieve for an LLM.",
    image: knnCosineImg,
    alt: 'Overhead view of a wooden study desk with an index card reading Query: "How do rockets land?" connected by three golden rays to three space-engineering passages labeled k = 3 closest angles (cos 0.96, 0.92, 0.89), while a cookbook sits sideways labeled Ignored (cos 0.04).',
    table: {
      caption:
        'Top-k retrieval for Query: "How do rockets land?" — shaded rows are the k = 3 closest angles.',
      headers: ["Stored passage", "Length", "cos(θ)", "Retrieved?"],
      rows: [
        {
          cells: [
            "Reusable booster touchdown",
            "120 words",
            "0.96",
            "Top-3 match ✓",
          ],
          shade: "clusterB",
        },
        {
          cells: [
            "Landing leg deployment",
            "95 words",
            "0.92",
            "Top-3 match ✓",
          ],
          shade: "clusterB",
        },
        {
          cells: [
            "Retro-propulsion burn",
            "140 words",
            "0.89",
            "Top-3 match ✓",
          ],
          shade: "clusterB",
        },
        {
          cells: ["Sourdough bread recipe", "120 words", "0.04", "Ignored"],
          shade: "muted",
        },
      ],
    },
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

          {slide.table && (
            <div className={styles.clusterTableWrap}>
              <table className={styles.clusterTable}>
                <caption className="visually-hidden">
                  {slide.table.caption}
                </caption>
                <thead>
                  <tr>
                    {slide.table.headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slide.table.rows.map((row) => (
                    <tr
                      key={row.cells[0]}
                      className={
                        row.shade === "clusterA"
                          ? styles.rowClusterA
                          : row.shade === "clusterB"
                            ? styles.rowClusterB
                            : styles.rowMuted
                      }
                    >
                      {row.cells.map((cell, ci) => (
                        <td key={`${row.cells[0]}-${ci}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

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
