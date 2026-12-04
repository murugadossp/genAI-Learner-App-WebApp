"use client";

import { Fragment, useId, useState } from "react";
import styles from "./lesson.module.css";

type SearchMode = "keyword" | "semantic";
type VerdictKind = "answer" | "trap" | "off";

interface Passage {
  id: string;
  title: string;
  body: string;
}

interface QueryScenario {
  id: string;
  label: string;
  queryText: string;
  contentTerms: string[];
  semanticScores: Record<string, number>;
  verdicts: Record<string, { kind: VerdictKind; label: string }>;
  summaries: Record<SearchMode, string>;
}

const PASSAGES: Passage[] = [
  {
    id: "P1",
    title: "Temporarily freezing a recurring subscription",
    body: "You can place a recurring billing cycle on hold for up to two billing cycles from Account Settings without losing your saved notes.",
  },
  {
    id: "P2",
    title: "Monthly plan billing overview",
    body: "Your monthly plan renews automatically on the first of each month and sends a receipt by email.",
  },
  {
    id: "P3",
    title: "Error ERR-4092: card verification timeout",
    body: "Code ERR-4092 appears when the bank takes too long to confirm a payment; wait two minutes and retry checkout.",
  },
  {
    id: "P4",
    title: "Troubleshooting payment and checkout errors",
    body: "Most billing error messages happen because a card expired or the billing address does not match.",
  },
  {
    id: "P5",
    title: "Annual plan renewal reminders",
    body: "Annual plan renewal reminders are sent 30 days before your next billing date so you can review your seats.",
  },
  {
    id: "P6",
    title: "Annual membership cancellation window",
    body: "Annual memberships cannot be cancelled mid-term after the first 14 days; turning off renewal stops next year's charge.",
  },
];

const SCENARIOS: QueryScenario[] = [
  {
    id: "paraphrase",
    label: "Paraphrase query",
    queryText: "how to pause my monthly plan",
    contentTerms: ["pause", "monthly", "plan"],
    semanticScores: {
      P1: 0.89,
      P2: 0.64,
      P5: 0.55,
      P6: 0.48,
      P4: 0.34,
      P3: 0.28,
    },
    verdicts: {
      P1: { kind: "answer", label: "Answers the question" },
      P2: { kind: "trap", label: "Wrong answer" },
      P5: { kind: "off", label: "Off-target" },
      P6: { kind: "off", label: "Off-target" },
      P4: { kind: "off", label: "Off-target" },
      P3: { kind: "off", label: "Off-target" },
    },
    summaries: {
      keyword:
        "Keyword search ranks P2 #1 because it shares two exact terms ('monthly' and 'plan'), even though P2 says nothing about pausing. P1 uses 'freezing' and 'subscription', so it gets 0 exact matches and appears at #3 only by tie-break.",
      semantic:
        "In this simplified example, semantic search ranks P1 #1 (illustrative similarity 0.89) to illustrate how an embedding model can place 'pause my monthly plan' near 'freezing a recurring subscription' with zero shared content words.",
    },
  },
  {
    id: "exact-code",
    label: "Exact error code",
    queryText: "Error code ERR-4092",
    contentTerms: ["error", "code", "ERR-4092"],
    semanticScores: {
      P4: 0.84,
      P3: 0.76,
      P2: 0.58,
      P1: 0.42,
      P5: 0.36,
      P6: 0.31,
    },
    verdicts: {
      P3: { kind: "answer", label: "Answers the question" },
      P4: { kind: "trap", label: "Similar topic, wrong answer" },
      P1: { kind: "off", label: "Off-target" },
      P2: { kind: "off", label: "Off-target" },
      P5: { kind: "off", label: "Off-target" },
      P6: { kind: "off", label: "Off-target" },
    },
    summaries: {
      keyword:
        "Keyword search ranks P3 #1 because it matches all 3 exact terms ('error', 'code', 'ERR-4092') across the title and body. Exact identifiers are where lexical search tends to shine.",
      semantic:
        "In this simplified example, semantic search ranks P4 #1 (0.84) to illustrate how pure semantic search can drift toward a broad checkout-error guide when an opaque code like 'ERR-4092' carries weak meaning for a general embedding model.",
    },
  },
  {
    id: "similar-not-relevant",
    label: "Similar but not relevant",
    queryText: "Can I cancel an annual plan after 30 days?",
    contentTerms: ["cancel", "annual", "plan", "30", "days"],
    semanticScores: {
      P5: 0.91,
      P6: 0.81,
      P2: 0.72,
      P1: 0.51,
      P4: 0.32,
      P3: 0.25,
    },
    verdicts: {
      P5: { kind: "trap", label: "Similar topic, wrong answer" },
      P6: { kind: "answer", label: "Answers the question" },
      P2: { kind: "off", label: "Off-target" },
      P1: { kind: "off", label: "Off-target" },
      P4: { kind: "off", label: "Off-target" },
      P3: { kind: "off", label: "Off-target" },
    },
    summaries: {
      keyword:
        "Keyword search ranks P5 #1 (4 exact terms: 'annual', 'plan', '30', 'days'), even though P5 is about renewal reminders rather than cancelling. The actual cancellation rule (P6) lands at #2.",
      semantic:
        "In this simplified example, semantic search also ranks P5 #1 (0.91) to illustrate how shared topic words ('annual plan' and '30 days') can score high without answering the cancellation rule. The actual answer (P6, 0.81) sits at #2.",
    },
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchedTermsFor(passage: Passage, contentTerms: string[]): string[] {
  const haystack = `${passage.title} ${passage.body}`.toLowerCase();
  return contentTerms.filter((term) => {
    const pattern = new RegExp(
      `\\b${escapeRegExp(term.toLowerCase())}\\b`,
      "i",
    );
    return pattern.test(haystack);
  });
}

function highlightMatches(text: string, terms: string[]) {
  if (terms.length === 0) return text;
  const pattern = new RegExp(
    `(${terms.map((t) => `\\b${escapeRegExp(t)}\\b`).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={`${part}-${idx}`} className={styles.matchHighlight}>
        {part}
      </mark>
    ) : (
      <Fragment key={`${part}-${idx}`}>{part}</Fragment>
    ),
  );
}

export function SearchExplorer() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [mode, setMode] = useState<SearchMode>("keyword");
  const summaryId = useId();

  const scenario =
    SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0];

  const ranked = [...PASSAGES]
    .map((passage, index) => {
      const matched = matchedTermsFor(passage, scenario.contentTerms);
      const similarity = scenario.semanticScores[passage.id] ?? 0;
      return {
        passage,
        index,
        matched,
        similarity,
        verdict: scenario.verdicts[passage.id] ?? {
          kind: "off" as VerdictKind,
          label: "Off-target",
        },
      };
    })
    .sort((a, b) => {
      if (mode === "keyword") {
        if (b.matched.length !== a.matched.length) {
          return b.matched.length - a.matched.length;
        }
        return a.index - b.index;
      }
      if (b.similarity !== a.similarity) {
        return b.similarity - a.similarity;
      }
      return a.index - b.index;
    })
    .slice(0, 3);

  const topResult = ranked[0];
  const modeLabel = mode === "keyword" ? "Keyword search" : "Semantic search";

  function handleReset() {
    setScenarioId(SCENARIOS[0].id);
    setMode("keyword");
  }

  return (
    <div className="lab">
      <div className="lab-head">
        <span>01 / Keyword vs semantic search explorer</span>
        <span>Simplified 6-passage corpus</span>
      </div>
      <div className="lab-body">
        <div className={styles.disclosure}>
          <strong>Simplified simulation:</strong> This lab always shows three
          rows. Keyword mode counts each distinct query content term once across
          title and body (case-insensitively), filling any zero-match rows by
          passage ID order (P1–P6). Semantic mode uses illustrative similarity
          scores (0.00–1.00)—not a live embedding model or production vector
          database.
        </div>

        <p className={styles.controlLabel}>Try it in this order</p>
        <ol className={styles.stepsList}>
          <li>
            Start on the <strong>Paraphrase query</strong> in{" "}
            <strong>Keyword search</strong> mode and note why the top result
            misses the answer.
          </li>
          <li>
            Toggle to <strong>Semantic search</strong> and watch passage P1 jump
            to #1.
          </li>
          <li>
            Select <strong>Exact error code</strong> and compare{" "}
            <strong>Keyword search</strong> vs <strong>Semantic search</strong>.
          </li>
          <li>
            Select <strong>Similar but not relevant</strong>, make sure{" "}
            <strong>Semantic search</strong> is active, and inspect why #1 has
            the highest similarity score yet still fails to answer the question.
          </li>
        </ol>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>1. Choose a query</span>
          <div
            className={styles.queryGroup}
            role="group"
            aria-label="Choose a search query"
            aria-describedby={summaryId}
          >
            {SCENARIOS.map((item) => {
              const pressed = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={styles.queryBtn}
                  aria-pressed={pressed}
                  onClick={() => setScenarioId(item.id)}
                >
                  <span className={styles.queryTag}>{item.label}</span>
                  <span>&ldquo;{item.queryText}&rdquo;</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>2. Toggle search method</span>
          <div
            className={styles.modeBar}
            role="group"
            aria-label="Choose search method"
            aria-describedby={summaryId}
          >
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={mode === "keyword"}
              onClick={() => setMode("keyword")}
            >
              Keyword search
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={mode === "semantic"}
              onClick={() => setMode("semantic")}
            >
              Semantic search
            </button>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>

        <div className={styles.activeQueryBanner}>
          <strong>Active query:</strong> &ldquo;{scenario.queryText}&rdquo; ·{" "}
          <strong>Mode:</strong> {modeLabel}
        </div>

        <ol className={styles.resultsList} aria-label="Top 3 retrieved results">
          {ranked.map((item, rankIndex) => {
            const verdictClass =
              item.verdict.kind === "answer"
                ? styles.verdictAnswer
                : item.verdict.kind === "trap"
                  ? styles.verdictTrap
                  : styles.verdictOff;

            return (
              <li
                key={item.passage.id}
                className={`${styles.resultCard} ${
                  rankIndex === 0 ? styles.resultCardTop : ""
                }`}
              >
                <div className={styles.resultHeader}>
                  <div className={styles.rankTitle}>
                    <span className={styles.rankBadge}>
                      #{rankIndex + 1} · {item.passage.id}
                    </span>
                    <span className={styles.passageTitle}>
                      {mode === "keyword"
                        ? highlightMatches(item.passage.title, item.matched)
                        : item.passage.title}
                    </span>
                  </div>
                  <span className={`${styles.verdict} ${verdictClass}`}>
                    {item.verdict.label}
                  </span>
                </div>

                <p className={styles.passageBody}>
                  {mode === "keyword"
                    ? highlightMatches(item.passage.body, item.matched)
                    : item.passage.body}
                </p>

                {mode === "keyword" ? (
                  <div className={styles.metricRow}>
                    <span>
                      Exact matches: <strong>{item.matched.length}</strong>{" "}
                      {item.matched.length > 0
                        ? `(${item.matched.join(", ")})`
                        : "(none)"}
                    </span>
                  </div>
                ) : (
                  <div className={styles.metricRow}>
                    <span>
                      Illustrative similarity:{" "}
                      <strong>{item.similarity.toFixed(2)}</strong>
                    </span>
                    <span className={styles.scoreBar} aria-hidden="true">
                      <span
                        className={styles.scoreFill}
                        style={{
                          width: `${Math.round(item.similarity * 100)}%`,
                        }}
                      />
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div
          id={summaryId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={styles.verdictSummary}
        >
          <p>
            <strong>
              Top result ({topResult.passage.id} — {topResult.verdict.label}):
            </strong>{" "}
            {scenario.summaries[mode]}
          </p>
        </div>
      </div>
    </div>
  );
}
