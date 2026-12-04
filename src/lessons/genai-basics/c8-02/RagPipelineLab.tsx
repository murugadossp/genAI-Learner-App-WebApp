"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type StageId = "start" | "retrieve" | "context" | "generate";
type PolicyVersion = "v14" | "v21";

const STAGES: { id: StageId; label: string; title: string; badge: string }[] = [
  {
    id: "start",
    label: "Start: Question",
    title: "Start: The user asks a question",
    badge: "Input",
  },
  {
    id: "retrieve",
    label: "1. Retrieve",
    title: "Stage 1: Retrieve matching evidence",
    badge: "Inference step 1",
  },
  {
    id: "context",
    label: "2. Build context",
    title: "Stage 2: Build the prompt context",
    badge: "Inference step 2",
  },
  {
    id: "generate",
    label: "3. Generate",
    title: "Stage 3: Generate a grounded answer",
    badge: "Inference step 3",
  },
];

const USER_QUESTION =
  "Can I return an opened headset after 20 days with my receipt?";

const SYSTEM_INSTRUCTION =
  "Answer the campus store question using only the retrieved handbook passage. If the passage does not cover the question, say you do not know.";

function getHandbookSnippets(policy: PolicyVersion) {
  const days = policy === "v14" ? 14 : 21;
  return [
    {
      id: "A",
      title: "Opened Electronics Returns",
      text: `Opened electronics (headsets, mice, keyboards) can be returned within ${days} days of purchase with a receipt.`,
      matched: true,
    },
    {
      id: "B",
      title: "Unopened Items",
      text: "Unopened items in original sealed packaging can be returned within 30 days of purchase.",
      matched: false,
    },
    {
      id: "C",
      title: "Campus Store Hours",
      text: "The campus store is open Monday to Friday, 9 AM to 6 PM.",
      matched: false,
    },
    {
      id: "D",
      title: "Student Discount",
      text: "Students with a valid ID receive 10% off notebooks and stationery.",
      matched: false,
    },
  ];
}

export function RagPipelineLab() {
  const [stageIndex, setStageIndex] = useState(0);
  const [policy, setPolicy] = useState<PolicyVersion>("v14");
  const statusId = useId();

  const currentStage = STAGES[stageIndex];
  const snippets = getHandbookSnippets(policy);
  const matchedSnippet = snippets[0];
  const days = policy === "v14" ? 14 : 21;

  const liveAnnouncement =
    currentStage.id === "start"
      ? `Start: Question selected. Handbook return window is ${days} days. Model weights stay unchanged.`
      : currentStage.id === "retrieve"
        ? `Stage 1 Retrieve: Pulled Snippet A (${days}-day opened electronics policy) from the 4-snippet store. Model weights stay unchanged.`
        : currentStage.id === "context"
          ? `Stage 2 Build context: Assembled system instruction, Snippet A (${days}-day rule), and the user question inside the context window. Model weights stay unchanged.`
          : policy === "v14"
            ? "Stage 3 Generate (fresh query on 14-day store): Answer is No — 20 days is past the 14-day opened electronics limit. Model weights stayed unchanged."
            : "Stage 3 Generate (fresh query on 21-day store): Answer flips to Yes — 20 days is within the updated 21-day opened electronics limit, while model weights stayed unchanged.";

  function handleReset() {
    setStageIndex(0);
    setPolicy("v14");
  }

  return (
    <div className="lab" data-testid="rag-pipeline-lab">
      <div className="lab-head">
        <span>01 / RAG pipeline stepper</span>
        <span>Simplified toy simulation</span>
      </div>

      <div className="lab-body">
        <div
          className={styles.weightsBanner}
          data-testid="weights-status-banner"
        >
          <span className={styles.weightsTitle}>Model weights</span>
          <span className={styles.weightsStatus}>
            Unchanged (inference time only)
          </span>
        </div>

        <div
          className={styles.policyBar}
          role="group"
          aria-label="Knowledge store handbook version"
          aria-describedby={statusId}
        >
          <span className={styles.policyLabel}>
            Store version (re-runs query):
          </span>
          <button
            type="button"
            className={styles.policyBtn}
            aria-pressed={policy === "v14"}
            onClick={() => setPolicy("v14")}
          >
            Current handbook (14 days)
          </button>
          <button
            type="button"
            className={styles.policyBtn}
            aria-pressed={policy === "v21"}
            onClick={() => setPolicy("v21")}
          >
            Updated handbook (21 days)
          </button>
        </div>

        <div className={styles.labControlsRow}>
          <div
            className={styles.stageBar}
            role="group"
            aria-label="RAG pipeline stages"
            aria-describedby={statusId}
          >
            {STAGES.map((stage, index) => (
              <button
                key={stage.id}
                type="button"
                className={styles.stageBtn}
                aria-pressed={stageIndex === index}
                onClick={() => setStageIndex(index)}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.stagePanel} data-testid="rag-stage-panel">
          <div className={styles.stagePanelHead}>
            <h3 className={styles.stagePanelTitle}>{currentStage.title}</h3>
            <span className={styles.stageBadge}>{currentStage.badge}</span>
          </div>

          {currentStage.id === "start" && (
            <div>
              <p className="micro">
                The model has not seen this campus store&apos;s private handbook
                during training, so the RAG system starts with the user&apos;s
                question.
              </p>
              <div className={styles.promptPart}>
                <span className={styles.promptPartLabel}>User question</span>
                &ldquo;{USER_QUESTION}&rdquo;
              </div>
            </div>
          )}

          {currentStage.id === "retrieve" && (
            <div>
              <p className="micro">
                The retriever searches the external knowledge store for passages
                about returning an opened headset and selects the closest match
                (Snippet A).
              </p>
              <ul className={styles.snippetList}>
                {snippets.map((snippet) => (
                  <li
                    key={snippet.id}
                    className={`${styles.snippetItem} ${
                      snippet.matched ? styles.snippetMatched : ""
                    }`}
                  >
                    <span className={styles.snippetTag}>
                      Snippet {snippet.id} ·{" "}
                      {snippet.matched ? "Retrieved" : "Not selected"}
                    </span>
                    <strong>{snippet.title}:</strong> {snippet.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {currentStage.id === "context" && (
            <div>
              <p className="micro">
                Before calling the model, the system combines the instruction,
                the retrieved passage, and the user&apos;s question into one
                prompt inside the context window.
              </p>
              <div className={styles.promptBlock}>
                <div className={styles.promptPart}>
                  <span className={styles.promptPartLabel}>
                    1. System instruction
                  </span>
                  {SYSTEM_INSTRUCTION}
                </div>
                <div
                  className={`${styles.promptPart} ${styles.promptPartHighlight}`}
                >
                  <span className={styles.promptPartLabel}>
                    2. Retrieved passage (Snippet A ·{" "}
                    {policy === "v14" ? "Current store" : "Updated store"})
                  </span>
                  {matchedSnippet.text}
                </div>
                <div className={styles.promptPart}>
                  <span className={styles.promptPartLabel}>
                    3. User question
                  </span>
                  {USER_QUESTION}
                </div>
              </div>
            </div>
          )}

          {currentStage.id === "generate" && (
            <div>
              <p className="micro">
                The frozen model reads the assembled prompt and generates an
                answer grounded in Snippet A. No weights change.
              </p>
              <div className={styles.answerBox} data-testid="rag-answer-box">
                {policy === "v14" ? (
                  <>
                    <p className={styles.answerVerdict}>
                      Answer: No — past the 14-day return window.
                    </p>
                    <p className={styles.answerReason}>
                      Based on the retrieved policy (Snippet A), opened
                      electronics with a receipt can be returned within 14 days
                      of purchase, so 20 days is past the limit.
                    </p>
                  </>
                ) : (
                  <>
                    <p className={styles.answerVerdict}>
                      Answer: Yes — within the updated 21-day return window.
                    </p>
                    <p className={styles.answerReason}>
                      Based on the updated passage retrieved from the store
                      (Snippet A), opened electronics with a receipt can now be
                      returned within 21 days of purchase, so 20 days is within
                      the limit.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className={styles.labFooterRow}>
          <button
            type="button"
            disabled={stageIndex === 0}
            onClick={() => setStageIndex((prev) => Math.max(0, prev - 1))}
          >
            ← Previous
          </button>
          <button
            type="button"
            className="button small"
            disabled={stageIndex === STAGES.length - 1}
            onClick={() =>
              setStageIndex((prev) => Math.min(STAGES.length - 1, prev + 1))
            }
          >
            Next stage →
          </button>
          <button type="button" onClick={handleReset}>
            Reset
          </button>
        </div>

        <div
          id={statusId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={styles.liveNote}
        >
          {liveAnnouncement}
        </div>

        <p className={styles.labDisclosure}>
          Note: This simplified demo uses fixed rules on 4 sample snippets to
          illustrate the RAG sequence, not a live search engine or AI model.
        </p>
      </div>
    </div>
  );
}
