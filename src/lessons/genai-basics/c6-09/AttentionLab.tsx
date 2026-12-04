"use client";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import styles from "./lesson.module.css";

type SentenceKey = "river" | "savings";

type SentenceConfig = {
  key: SentenceKey;
  label: string;
  tokens: string[];
  weightsByFocus: number[][];
  notesByFocus: string[];
  nextHintsForBank: string[];
};

const SENTENCES: Record<SentenceKey, SentenceConfig> = {
  river: {
    key: "river",
    label: "Sentence A: ... quiet river bank",
    tokens: ["She", "walked", "past", "the", "quiet", "river", "bank"],
    weightsByFocus: [
      [100],
      [58, 42],
      [14, 52, 34],
      [10, 22, 34, 34],
      [8, 18, 16, 20, 38],
      [6, 12, 14, 10, 26, 32],
      [4, 6, 8, 4, 18, 54, 6],
    ],
    notesByFocus: [
      "Only position 1 is visible under the causal mask, so 'She' places 100% of its weight on itself.",
      "'walked' looks back to 'She' (58%) for who moved, and keeps 42% on itself. Later words are masked (0%).",
      "'past' connects mainly to 'walked' (52%) and itself (34%). Later words (including 'river' or 'savings') are masked.",
      "'the' distributes weight across itself and earlier words ('past' 34%, itself 34%, 'walked' 22%, 'She' 10%). Positions 1-5 match Sentence B.",
      "'quiet' attends to itself (38%) and earlier words in the sentence ('the' 20%, 'walked' 18%). It cannot see 'river' yet.",
      "'river' puts 26% on its modifier 'quiet' and 32% on itself, while 'bank' is still masked.",
      "'bank' places 54% on 'river' and 18% on 'quiet' (plus 28% across the other 5 tokens), blending shoreline clues into 'bank'.",
    ],
    nextHintsForBank: ["water", "trail", "to"],
  },
  savings: {
    key: "savings",
    label: "Sentence B: ... quiet savings bank",
    tokens: ["She", "walked", "past", "the", "quiet", "savings", "bank"],
    weightsByFocus: [
      [100],
      [58, 42],
      [14, 52, 34],
      [10, 22, 34, 34],
      [8, 18, 16, 20, 38],
      [6, 12, 14, 10, 22, 36],
      [4, 6, 8, 4, 14, 58, 6],
    ],
    notesByFocus: [
      "Only position 1 is visible under the causal mask, so 'She' places 100% of its weight on itself.",
      "'walked' looks back to 'She' (58%) for who moved, and keeps 42% on itself. Later words are masked (0%).",
      "'past' connects mainly to 'walked' (52%) and itself (34%). Later words (including 'savings') are masked.",
      "'the' distributes weight across itself and earlier words ('past' 34%, itself 34%, 'walked' 22%, 'She' 10%). Positions 1-5 match Sentence A.",
      "'quiet' attends to itself (38%) and earlier words in the sentence ('the' 20%, 'walked' 18%). It cannot see 'savings' yet.",
      "'savings' puts 36% on itself and 22% on 'quiet', while 'bank' is still masked.",
      "'bank' places 58% on 'savings' and 14% on 'quiet' (plus 28% across the other 5 tokens), blending money-institution clues into 'bank'.",
    ],
    nextHintsForBank: ["branch", "lobby", "to"],
  },
};

const DEFAULT_SENTENCE: SentenceKey = "river";
const DEFAULT_FOCUS = 6;

export function AttentionLab() {
  const [sentenceKey, setSentenceKey] = useState<SentenceKey>(DEFAULT_SENTENCE);
  const [focusIdx, setFocusIdx] = useState<number>(DEFAULT_FOCUS);
  const maskHintId = useId();
  const sentenceARef = useRef<HTMLButtonElement>(null);

  const active = SENTENCES[sentenceKey];
  const activeWeights = active.weightsByFocus[focusIdx];
  const focusWord = active.tokens[focusIdx];

  const isDefault =
    sentenceKey === DEFAULT_SENTENCE && focusIdx === DEFAULT_FOCUS;

  return (
    <div className="lab">
      <div className="lab-head">
        <span>01 / ATTENTION EXPLORER</span>
        <span>Simplified causal weights (100% sum)</span>
      </div>
      <div className="lab-body">
        <div
          className={styles.labControls}
          role="group"
          aria-label="Choose a contrasting sentence"
        >
          {(["river", "savings"] as SentenceKey[]).map((key) => {
            const cfg = SENTENCES[key];
            const pressed = sentenceKey === key;
            return (
              <button
                key={key}
                ref={key === "river" ? sentenceARef : undefined}
                type="button"
                className={styles.sentenceBtn}
                aria-pressed={pressed}
                onClick={() => setSentenceKey(key)}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        <p id={maskHintId} className="micro">
          Tap any word to act as the focus token (positions after it are masked
          at 0%):
        </p>

        <div
          className={styles.wordRow}
          role="group"
          aria-label="Tokens in the active sentence"
          aria-describedby={maskHintId}
        >
          {active.tokens.map((word, idx) => {
            const isFocus = focusIdx === idx;
            const isMasked = idx > focusIdx;
            return (
              <button
                key={`${sentenceKey}-${idx}-${word}`}
                type="button"
                className={`${styles.wordBtn} ${isMasked ? styles.wordBtnMasked : ""}`}
                aria-pressed={isFocus}
                onClick={() => setFocusIdx(idx)}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div className={styles.focusHeader}>
          <strong>
            Focus token #{focusIdx + 1}: &ldquo;{focusWord}&rdquo;
          </strong>
          <span className="micro">
            Active weights sum to{" "}
            {activeWeights.reduce((sum, val) => sum + val, 0)}%
          </span>
        </div>

        <div
          className={styles.weightList}
          aria-label={`Illustrative attention weights for ${focusWord}`}
        >
          {active.tokens.map((token, idx) => {
            const masked = idx > focusIdx;
            const weight = masked ? 0 : activeWeights[idx];
            return (
              <div
                key={`row-${idx}-${token}`}
                className={`${styles.weightRow} ${masked ? styles.weightRowMasked : ""}`}
              >
                <span className={styles.weightToken}>{token}</span>
                <div className={styles.weightTrack} aria-hidden="true">
                  <span
                    className={styles.weightFill}
                    style={{ width: `${weight}%` }}
                  />
                </div>
                <span className={styles.weightValue}>
                  {masked ? "0% · masked" : `${weight}%`}
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.labSummary} role="status" aria-live="polite">
          <p>{active.notesByFocus[focusIdx]}</p>
        </div>

        {focusIdx === 6 && (
          <div className={styles.traceBox}>
            <p className="micro">
              Toy next-token examples (Lesson 2.2) — not calculated from the
              displayed attention percentages above:
            </p>
            <div className={styles.hintList}>
              {active.nextHintsForBank.map((hint) => (
                <span key={hint} className={styles.hintChip}>
                  {hint}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="lab-actions">
          <button
            type="button"
            disabled={isDefault}
            onClick={() => {
              flushSync(() => {
                setSentenceKey(DEFAULT_SENTENCE);
                setFocusIdx(DEFAULT_FOCUS);
              });
              sentenceARef.current?.focus();
            }}
          >
            Reset explorer
          </button>
          <span className="micro">
            Illustrative values for one causal head — not live model weights.
          </span>
        </div>
      </div>
    </div>
  );
}
