"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type CaseKey = "case-a" | "case-b";
type StepKey = 1 | 2 | 3;

interface ChunkItem {
  id: string;
  label: string;
  text: string;
  stage1Rank: number;
  stage1Score: string;
  stage2Score: number;
  stage2ScoreLabel: string;
  isAnswer: boolean;
}

const CHUNKS: ChunkItem[] = [
  {
    id: "chunk-b",
    label: "Chunk B · Local taxi policy",
    text: "Taxis between downtown offices are not reimbursable unless carrying heavy equipment.",
    stage1Rank: 1,
    stage1Score: "0.86",
    stage2Score: 0.18,
    stage2ScoreLabel: "0.18",
    isAnswer: false,
  },
  {
    id: "chunk-a",
    label: "Chunk A · Standard airport transit",
    text: "Employees should use the airport rail shuttle during regular daytime hours.",
    stage1Rank: 2,
    stage1Score: "0.83",
    stage2Score: 0.42,
    stage2ScoreLabel: "0.42",
    isAnswer: false,
  },
  {
    id: "chunk-c",
    label: "Chunk C · Flight booking rules",
    text: "Economy class flights must be booked at least 14 days before departure.",
    stage1Rank: 3,
    stage1Score: "0.79",
    stage2Score: 0.28,
    stage2ScoreLabel: "0.28",
    isAnswer: false,
  },
  {
    id: "chunk-d",
    label: "Chunk D · Airport parking rates",
    text: "Long-term airport parking is reimbursed up to $25 per day.",
    stage1Rank: 4,
    stage1Score: "0.75",
    stage2Score: 0.24,
    stage2ScoreLabel: "0.24",
    isAnswer: false,
  },
  {
    id: "chunk-e",
    label: "Chunk E · Early-morning flights before 6 a.m.",
    text: "Early-morning flights before 6 a.m.: a taxi to the airport is reimbursable up to $75 with a receipt.",
    stage1Rank: 5,
    stage1Score: "0.71",
    stage2Score: 0.95,
    stage2ScoreLabel: "0.95",
    isAnswer: true,
  },
  {
    id: "chunk-f",
    label: "Chunk F · Meal allowance",
    text: "Travelers may claim up to $40 for breakfast on departure days.",
    stage1Rank: 6,
    stage1Score: "0.66",
    stage2Score: 0.14,
    stage2ScoreLabel: "0.14",
    isAnswer: false,
  },
];

const STEP_LABELS: Record<StepKey, string> = {
  1: "1. Stage 1 fetch",
  2: "2. Stage 2 rerank",
  3: "3. Keep top 2 for prompt",
};

function getStatusMessage(activeCase: CaseKey, step: StepKey): string {
  if (activeCase === "case-a") {
    if (step === 1) {
      return "Case A, Step 1: Stage 1 pulls a 6-chunk candidate set (top-6). Chunk E answers the 5 a.m. airport taxi question, but sits down at rank #5 behind look-alike chunks.";
    }
    if (step === 2) {
      return "Case A, Step 2: The Stage 2 reranker scores all 6 candidates against the query and reorders the shortlist. Chunk E jumps from #5 to #1 (0.95).";
    }
    return "Case A, Step 3: Prompt selection keeps the top 2 chunks (Chunk E and Chunk A). The answering model now receives the early-morning taxi rule.";
  }

  if (step === 1) {
    return "Case B, Step 1: Stage 1 uses a narrow top-3 cutoff and pulls only Chunks B, A, and C. Chunk E stays left behind in the store and never enters the candidate set.";
  }
  if (step === 2) {
    return "Case B, Step 2: The Stage 2 reranker reorders the 3 chunks it received into [A, C, B]. Because Chunk E was not in the candidate set, it stays missing.";
  }
  return "Case B, Step 3: Prompt selection keeps the top 2 chunks (Chunk A and Chunk C). The early-morning taxi rule is still missing from the prompt.";
}

export function RerankLab() {
  const [activeCase, setActiveCase] = useState<CaseKey>("case-a");
  const [step, setStep] = useState<StepKey>(1);
  const statusId = useId();

  const candidatePool = activeCase === "case-a" ? CHUNKS : CHUNKS.slice(0, 3);

  const displayedChunks =
    step === 1
      ? candidatePool
      : [...candidatePool].sort((a, b) => b.stage2Score - a.stage2Score);

  const leftBehindAnswer = CHUNKS.find((chunk) => chunk.isAnswer)!;
  const statusMessage = getStatusMessage(activeCase, step);

  function handleCaseChange(nextCase: CaseKey) {
    setActiveCase(nextCase);
    setStep(1);
  }

  function handleReset() {
    setActiveCase("case-a");
    setStep(1);
  }

  return (
    <div
      className={styles.labCard}
      data-testid="rerank-stepper-lab"
      aria-describedby={statusId}
    >
      <div className={styles.labHeader}>
        <strong>01 / Two-Stage Retrieval &amp; Reranking Stepper</strong>
        <span className="micro">Preset illustrative demo</span>
      </div>

      <div className={styles.labBody}>
        <div className={styles.disclosure}>
          Preset illustrative rankings and scores for this demo — not a live
          retriever or reranker.
        </div>

        <div className={styles.queryBar}>
          <span className={styles.queryTag}>Query</span>
          &ldquo;Can I claim a taxi to the airport for a 5 a.m. flight?&rdquo;
        </div>

        <div
          className={styles.controlGroup}
          role="group"
          aria-label="Choose a retrieval case"
        >
          <span className={styles.controlLabel}>Choose a case</span>
          <div className={styles.buttonRow}>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={activeCase === "case-a"}
              onClick={() => handleCaseChange("case-a")}
            >
              Case A: Evidence in shortlist (top-6)
            </button>
            <button
              type="button"
              className={styles.toggleBtn}
              aria-pressed={activeCase === "case-b"}
              onClick={() => handleCaseChange("case-b")}
            >
              Case B: Evidence missed (top-3 cutoff)
            </button>
          </div>
        </div>

        <div
          className={styles.controlGroup}
          role="group"
          aria-label="Choose a pipeline step"
        >
          <span className={styles.controlLabel}>Pipeline step</span>
          <div className={styles.buttonRow}>
            {([1, 2, 3] as StepKey[]).map((stepNum) => (
              <button
                key={stepNum}
                type="button"
                className={styles.stepBtn}
                aria-pressed={step === stepNum}
                onClick={() => setStep(stepNum)}
              >
                {STEP_LABELS[stepNum]}
              </button>
            ))}
          </div>
        </div>

        <div
          id={statusId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={styles.statusBox}
          data-testid="lab-status"
        >
          {statusMessage}
        </div>

        <ol className={styles.chunkList} data-testid="candidate-list">
          {displayedChunks.map((chunk, index) => {
            const currentRank = index + 1;
            const sentToPrompt = step === 3 && currentRank <= 2;
            const droppedAfterRerank = step === 3 && currentRank > 2;

            return (
              <li
                key={chunk.id}
                className={[
                  styles.chunkCard,
                  sentToPrompt ? styles.chunkCardSelected : "",
                  droppedAfterRerank ? styles.chunkCardDimmed : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-chunk-id={chunk.id}
              >
                <div className={styles.chunkHeader}>
                  <span
                    className={[
                      styles.rankBadge,
                      sentToPrompt ? styles.rankBadgeTop : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    #{currentRank}
                  </span>
                  <span className={styles.chunkTitle}>{chunk.label}</span>
                  {chunk.isAnswer ? (
                    <span
                      className={`${styles.statusPill} ${styles.statusPillAnswer}`}
                      data-testid="answer-badge"
                    >
                      Answering evidence
                    </span>
                  ) : (
                    <span className={styles.statusPill}>Look-alike</span>
                  )}
                  {sentToPrompt && (
                    <span
                      className={`${styles.statusPill} ${styles.statusPillPrompt}`}
                    >
                      Kept for prompt
                    </span>
                  )}
                  {droppedAfterRerank && (
                    <span className={styles.statusPill}>Not in top 2</span>
                  )}
                </div>

                <p className={styles.chunkText}>{chunk.text}</p>

                <div className={styles.scoreMeta}>
                  <span>
                    Stage 1: #{chunk.stage1Rank} ({chunk.stage1Score})
                  </span>
                  {step >= 2 && (
                    <span>
                      Stage 2 rerank: #{currentRank} ({chunk.stage2ScoreLabel})
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {activeCase === "case-b" && (
          <div
            className={styles.leftBehindBox}
            data-testid="left-behind-callout"
          >
            <span className={styles.leftBehindTitle}>
              Shown for you only — left in store (outside Stage 2 input)
            </span>
            <div className={styles.chunkHeader}>
              <span className={styles.rankBadge}>Stage 1: #5</span>
              <span className={styles.chunkTitle}>
                {leftBehindAnswer.label}
              </span>
              <span
                className={`${styles.statusPill} ${styles.statusPillAnswer}`}
              >
                Answering evidence
              </span>
            </div>
            <p className={styles.chunkText}>{leftBehindAnswer.text}</p>
            <span className="micro">
              Because Stage 1 kept only the top 3 chunks, the reranker never
              receives Chunk E and cannot move it into the prompt.
            </span>
          </div>
        )}

        <div className={styles.navActions}>
          <button
            type="button"
            disabled={step === 1}
            onClick={() =>
              setStep((prev) => (prev > 1 ? ((prev - 1) as StepKey) : prev))
            }
          >
            ← Previous step
          </button>
          <button
            type="button"
            disabled={step === 3}
            onClick={() =>
              setStep((prev) => (prev < 3 ? ((prev + 1) as StepKey) : prev))
            }
          >
            Next step →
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
    </div>
  );
}
