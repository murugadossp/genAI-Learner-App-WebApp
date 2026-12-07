"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type StrategyId = "sentence" | "fixed" | "natural" | "whole";

interface Sentence {
  id: string;
  section: string;
  text: string;
  words: number;
}

const SENTENCES: Sentence[] = [
  {
    id: "S1",
    section: "Meal Allowance",
    text: "Meals during work travel are covered up to $60 per day.",
    words: 11,
  },
  {
    id: "S2",
    section: "Meal Allowance",
    text: "Alcohol is not covered.",
    words: 4,
  },
  {
    id: "S3",
    section: "Receipts & Transit",
    text: "Receipts are required for all travel expenses over $25.",
    words: 9,
  },
  {
    id: "S4",
    section: "Receipts & Transit",
    text: "However, airport transit passes under $50 are exempt from this requirement.",
    words: 11,
  },
  {
    id: "S5",
    section: "Filing Deadlines",
    text: "Submit expense reports within 14 days of returning from travel.",
    words: 10,
  },
  {
    id: "S6",
    section: "Filing Deadlines",
    text: "Late reports need manager approval.",
    words: 5,
  },
];

const TOTAL_WORDS = 50;

const STRATEGIES: { id: StrategyId; label: string }[] = [
  { id: "sentence", label: "Too small (1 sentence)" },
  { id: "fixed", label: "Cut after word 24" },
  { id: "natural", label: "Natural sections" },
  { id: "whole", label: "Whole document" },
];

interface ChunkView {
  id: string;
  label: string;
  overlapSentence?: Sentence;
  coreSentences: Sentence[];
  words: number;
  matches: number;
}

const QUERY_TERMS = [
  { key: "receipt", pattern: /\breceipts?\b/i },
  { key: "airport", pattern: /\bairport\b/i },
  { key: "transit", pattern: /\btransit\b/i },
  { key: "pass", pattern: /\bpass(es)?\b/i },
];

function countMatches(text: string): number {
  return QUERY_TERMS.reduce(
    (sum, term) => sum + (term.pattern.test(text) ? 1 : 0),
    0,
  );
}

function buildChunks(strategy: StrategyId, overlap: boolean): ChunkView[] {
  let rawGroups: { label: string; indices: number[] }[];

  if (strategy === "sentence") {
    rawGroups = SENTENCES.map((s, idx) => ({
      label: `Chunk ${idx + 1} (${s.section})`,
      indices: [idx],
    }));
  } else if (strategy === "fixed") {
    rawGroups = [
      { label: "Chunk 1 (Words 1–24)", indices: [0, 1, 2] },
      { label: "Chunk 2 (Words 25–50)", indices: [3, 4, 5] },
    ];
  } else if (strategy === "natural") {
    rawGroups = [
      { label: "Chunk 1 (Meal Allowance)", indices: [0, 1] },
      { label: "Chunk 2 (Receipts & Transit)", indices: [2, 3] },
      { label: "Chunk 3 (Filing Deadlines)", indices: [4, 5] },
    ];
  } else {
    rawGroups = [
      { label: "Chunk 1 (Entire policy)", indices: [0, 1, 2, 3, 4, 5] },
    ];
  }

  return rawGroups.map((group, groupIdx) => {
    const firstIdx = group.indices[0];
    const hasOverlap =
      overlap && strategy !== "whole" && groupIdx > 0 && firstIdx > 0;
    const overlapSentence = hasOverlap ? SENTENCES[firstIdx - 1] : undefined;
    const coreSentences = group.indices.map((i) => SENTENCES[i]);
    const allSentences = overlapSentence
      ? [overlapSentence, ...coreSentences]
      : coreSentences;
    const fullText = allSentences.map((s) => s.text).join(" ");
    const words = allSentences.reduce((sum, s) => sum + s.words, 0);

    return {
      id: `chunk-${groupIdx + 1}`,
      label: group.label,
      overlapSentence,
      coreSentences,
      words,
      matches: countMatches(fullText),
    };
  });
}

function evaluateOutcome(
  strategy: StrategyId,
  overlap: boolean,
  topChunk: ChunkView,
): {
  statusLabel: string;
  isComplete: boolean;
  explanation: string;
} {
  const sentenceIds = new Set([
    ...(topChunk.overlapSentence ? [topChunk.overlapSentence.id] : []),
    ...topChunk.coreSentences.map((s) => s.id),
  ]);
  const hasRule = sentenceIds.has("S3");
  const hasException = sentenceIds.has("S4");

  if (!hasRule && hasException) {
    if (strategy === "fixed") {
      return {
        statusLabel: "Incomplete & mixed",
        isComplete: false,
        explanation:
          "The cut after word 24 split the receipt rule (Chunk 1) from the exception (Chunk 2) and mixed the exception with Filing Deadlines. Chunk 2 says 'exempt from this requirement' without naming which requirement.",
      };
    }
    return {
      statusLabel: "Incomplete — missing rule",
      isComplete: false,
      explanation:
        "Chunk 4 matches 'airport transit passes', but it only says 'exempt from this requirement.' Without the preceding receipt sentence, the chunk does not state which rule the pass is exempt from.",
    };
  }

  if (strategy === "natural" && !overlap) {
    return {
      statusLabel: "Complete & focused",
      isComplete: true,
      explanation:
        "Chunk 2 keeps both the $25 receipt rule and the $50 airport transit exception together with zero unrelated topics and no repeated text. A model reading this chunk has what it needs to answer 'No.'",
    };
  }

  if (strategy === "natural" && overlap) {
    return {
      statusLabel: "Complete, with extra noise",
      isComplete: true,
      explanation:
        "The rule and exception were already together in Chunk 2. Turning on overlap copied 'Alcohol is not covered.' from Meal Allowance, adding unrelated text and raising the word budget from 40% to 48%.",
    };
  }

  if (strategy === "sentence" && overlap) {
    return {
      statusLabel: "Complete (rescued by overlap)",
      isComplete: true,
      explanation:
        "Adding a 1-sentence overlap copied the receipt rule into Chunk 4 alongside the exception, so both facts appear together. The trade-off is repeating sentences across every adjacent chunk.",
    };
  }

  if (strategy === "fixed" && overlap) {
    return {
      statusLabel: "Complete, but noisy",
      isComplete: true,
      explanation:
        "The overlap bridge rescued the receipt rule across the cut after word 24, so Chunk 2 now keeps both facts together. However, it still pulls in Filing Deadlines and uses 70% of the toy word budget.",
    };
  }

  return {
    statusLabel: "Complete, but unfocused",
    isComplete: true,
    explanation:
      "The whole policy keeps the rule and exception together, but mixes Meals, Receipts, and Deadlines into one broad chunk and uses 100% of the toy word budget. In a long handbook, a single chunk can exceed token limits.",
  };
}

export function ChunkBoundaryLab() {
  const [strategy, setStrategy] = useState<StrategyId>("sentence");
  const [overlap, setOverlap] = useState(false);
  const summaryId = useId();

  const effectiveOverlap = strategy === "whole" ? false : overlap;
  const chunks = buildChunks(strategy, effectiveOverlap);

  let topIndex = 0;
  for (let i = 1; i < chunks.length; i++) {
    if (chunks[i].matches > chunks[topIndex].matches) {
      topIndex = i;
    }
  }
  const topChunk = chunks[topIndex];
  const budgetPct = Math.round((topChunk.words / TOTAL_WORDS) * 100);
  const outcome = evaluateOutcome(strategy, effectiveOverlap, topChunk);

  return (
    <div className={styles.labWrap} data-testid="chunk-boundary-lab">
      <div className={styles.labHeader}>
        <span className={styles.labTag}>01 / CHUNK BOUNDARY EXPLORER</span>
        <span className="micro">Simplified toy illustration</span>
      </div>

      <div className={styles.labBody}>
        <div className={styles.queryBar}>
          <strong>Test question:</strong> &ldquo;Do I need a receipt for a $40
          airport transit pass?&rdquo;
        </div>

        <p className={styles.disclosureTop}>
          <strong>How this toy explorer works:</strong> This is a simplified
          teaching illustration, not a live embedding model or vector database.
          Its toy retrieval rule checks four query terms (<em>receipt</em> /{" "}
          <em>receipts</em>, <em>airport</em>, <em>transit</em>, <em>pass</em> /{" "}
          <em>passes</em>), counting each matched term once per chunk and
          breaking ties in favor of the earlier chunk.{" "}
          <strong>Toy context budget</strong> measures the top chunk&apos;s
          words as a percentage of the 50 policy body words (excluding
          headings).
        </p>

        <div className={styles.controlsBlock}>
          <span className={styles.controlsLabel}>
            1. Choose chunk boundaries
          </span>
          <div
            className={styles.strategyGroup}
            role="group"
            aria-label="Chunking strategy"
            aria-describedby={summaryId}
          >
            {STRATEGIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.strategyBtn}
                aria-pressed={strategy === item.id}
                onClick={() => setStrategy(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={styles.secondaryRow}>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={effectiveOverlap}
              disabled={strategy === "whole"}
              aria-describedby={summaryId}
              onClick={() => setOverlap((prev) => !prev)}
            >
              Overlap bridge (1 sentence): {effectiveOverlap ? "On" : "Off"}
            </button>
            {strategy === "whole" && (
              <span className="micro">
                No chunk boundaries to overlap in a single-chunk document.
              </span>
            )}
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => {
                setStrategy("sentence");
                setOverlap(false);
              }}
            >
              Reset explorer
            </button>
          </div>
        </div>

        <div
          id={summaryId}
          className={styles.summaryBox}
          role="status"
          aria-live="polite"
          data-testid="lab-summary"
        >
          <div className={styles.metricsRow}>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Chunks created</span>
              <span className={styles.metricValue}>
                {chunks.length} {chunks.length === 1 ? "chunk" : "chunks"}
              </span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Top retrieved chunk</span>
              <span className={styles.metricValue}>{topChunk.label}</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricLabel}>Toy context budget</span>
              <span className={styles.metricValue}>
                {topChunk.words}/{TOTAL_WORDS} words ({budgetPct}%)
              </span>
            </div>
          </div>

          <div className={styles.statusRow}>
            <span
              className={`${styles.statusBadge} ${
                outcome.isComplete ? styles.statusComplete : styles.statusWarn
              }`}
              data-testid="outcome-badge"
            >
              {outcome.statusLabel}
            </span>
            <span className="micro">
              Query term matches in top chunk: {topChunk.matches} of 4
            </span>
          </div>

          <p className={styles.statusExplanation}>{outcome.explanation}</p>
        </div>

        <div className={styles.chunkGrid} aria-label="Resulting chunks">
          {chunks.map((chunk, idx) => {
            const isTop = idx === topIndex;
            return (
              <div
                key={chunk.id}
                className={`${styles.chunkCard} ${
                  isTop ? styles.chunkRetrieved : ""
                }`}
                data-testid={isTop ? "retrieved-chunk" : undefined}
              >
                <div className={styles.chunkMeta}>
                  <span className={styles.chunkTitle}>{chunk.label}</span>
                  <span>
                    {chunk.words} words · {chunk.matches}/4 query terms
                  </span>
                  {isTop && (
                    <span
                      className={styles.retrievedBadge}
                      data-testid="retrieved-badge"
                    >
                      Top retrieved chunk
                    </span>
                  )}
                </div>
                <p className={styles.chunkText}>
                  {chunk.overlapSentence && (
                    <>
                      <span className={styles.overlapTag}>Overlap bridge</span>
                      {chunk.overlapSentence.text}{" "}
                    </>
                  )}
                  {chunk.coreSentences.map((s) => s.text).join(" ")}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
