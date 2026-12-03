"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

type Bucket = "model" | "retrieve";

type SortItem = {
  id: string;
  title: string;
  prompt: string;
  answer: Bucket;
  factor: string;
  matchText: string;
  missText: string;
};

const SORT_ITEMS: SortItem[] = [
  {
    id: "ooo-email",
    title: "Out-of-office email",
    prompt:
      '"Write a polite 3-sentence out-of-office reply saying I am away until Monday and will reply when I return."',
    answer: "model",
    factor: "General pattern",
    matchText:
      "Model knowledge fits here. Every needed detail is already in the prompt, and polite email phrasing is a general writing pattern from pretraining.",
    missText:
      "No external lookup is needed here. All specific facts (away until Monday, reply on return) are already in the prompt, so the model can draft from general writing patterns.",
  },
  {
    id: "warranty-ticket",
    title: "Warranty Ticket #519",
    prompt:
      '"Our customer filed warranty Ticket #519 yesterday in our internal support portal. Was the claim approved?"',
    answer: "retrieve",
    factor: "Private + recent/changing",
    matchText:
      "Retrieve first fits here. Ticket #519 lives in a private internal support portal and its recent approval status is missing from the prompt.",
    missText:
      "Model knowledge cannot answer this safely. Ticket #519 is a private, recent record outside pretraining, so answering without lookup risks a guess.",
  },
  {
    id: "leap-year",
    title: "Leap year explanation",
    prompt:
      '"Explain in two plain sentences why the calendar adds February 29 in a leap year."',
    answer: "model",
    factor: "General, stable knowledge",
    matchText:
      "Model knowledge fits here. Why leap years exist is stable, general public knowledge covered widely during pretraining.",
    missText:
      "No external lookup is required for this general explanation. Leap-year rules are stable public knowledge, not a private, live, or organization-specific record.",
  },
  {
    id: "leave-policy",
    title: "2026 parental leave policy",
    prompt:
      '"Quote the exact paid weeks and eligibility rules from our company\'s internal 2026 human resources (HR) Parental Leave Policy."',
    answer: "retrieve",
    factor: "Private + exact record + verifiable source",
    matchText:
      "Retrieve first fits here. An internal 2026 HR policy is private and requires exact wording backed by verifiable source text supplied to the model.",
    missText:
      "Model knowledge cannot safely quote an internal policy. The document is private and exact eligibility wording must follow retrieved source text rather than a fluent guess.",
  },
  {
    id: "customer-notes",
    title: "Customer note summary",
    prompt:
      '"Summarize these three customer notes in one sentence: Zipper arrived jammed. Customer wants a replacement in medium. Prefers email updates."',
    answer: "model",
    factor: "All facts already in the prompt",
    matchText:
      "Model knowledge fits here. Even though these are private customer notes, every needed fact is already supplied in the prompt, so the model applies general summarization patterns with no external lookup.",
    missText:
      "No separate lookup is needed here. Because all three notes are already supplied in the prompt, the model has the exact text in front of it and only needs its general summarization skill.",
  },
  {
    id: "flight-gate",
    title: "Morning flight gate",
    prompt:
      '"Which boarding gate is Flight AC 412 departing from at Toronto Pearson this morning?"',
    answer: "retrieve",
    factor: "Recent / changing live schedule",
    matchText:
      "Retrieve first fits here. Boarding gates are live, changing schedule data after the model's knowledge cutoff and must be fetched from a current source.",
    missText:
      "Model knowledge cannot know this morning's gate. Flight gate assignments change in real time after pretraining, so the app must retrieve live schedule data first.",
  },
];

export function KnowledgeSortLab() {
  const [choices, setChoices] = useState<Record<string, Bucket>>({});
  const [announcement, setAnnouncement] = useState("");

  const sortedCount = Object.keys(choices).length;
  const matchedCount = SORT_ITEMS.filter(
    (item) => choices[item.id] === item.answer,
  ).length;

  function handleSelect(item: SortItem, bucket: Bucket) {
    setChoices((prev) => ({ ...prev, [item.id]: bucket }));
    const isMatch = bucket === item.answer;
    const bucketLabel =
      bucket === "model" ? "Model knowledge" : "Retrieve first";
    setAnnouncement(
      `${item.title}: chosen ${bucketLabel}. ${isMatch ? "Matches the rule." : "Try the other bucket."} ${isMatch ? item.matchText : item.missText}`,
    );
  }

  function handleReset() {
    setChoices({});
    setAnnouncement("Sorting lab reset. All six prompts cleared.");
  }

  return (
    <div className={styles.labWrap} data-testid="knowledge-sort-lab">
      <div className={styles.labHead}>
        <span className="eyebrow">
          01 / Sort: Model knowledge or retrieve first
        </span>
        <span className={styles.labStatus} data-testid="lab-progress">
          Sorted {sortedCount} of {SORT_ITEMS.length} · {matchedCount} matched
        </span>
      </div>

      <div className={styles.labBody}>
        <div className={styles.cardList}>
          {SORT_ITEMS.map((item, idx) => {
            const chosen = choices[item.id];
            const isMatch = chosen === item.answer;
            const feedbackId = `sort-feedback-${item.id}`;

            return (
              <div
                key={item.id}
                className={styles.promptCard}
                data-testid={`sort-card-${item.id}`}
              >
                <div className={styles.promptHeader}>
                  <h3 className={styles.promptTitle}>{item.title}</h3>
                  <span className={styles.promptIndex}>
                    Prompt {idx + 1} of {SORT_ITEMS.length}
                  </span>
                </div>
                <p className={styles.promptQuote}>{item.prompt}</p>

                <div
                  className={styles.choiceRow}
                  role="group"
                  aria-label={`Sort ${item.title}`}
                  aria-describedby={chosen ? feedbackId : undefined}
                >
                  <button
                    type="button"
                    className={styles.choiceBtn}
                    aria-pressed={chosen === "model"}
                    onClick={() => handleSelect(item, "model")}
                  >
                    Model knowledge
                  </button>
                  <button
                    type="button"
                    className={styles.choiceBtn}
                    aria-pressed={chosen === "retrieve"}
                    onClick={() => handleSelect(item, "retrieve")}
                  >
                    Retrieve first
                  </button>
                </div>

                {chosen && (
                  <div
                    id={feedbackId}
                    className={`${styles.cardFeedback} ${
                      isMatch
                        ? styles.cardFeedbackMatch
                        : styles.cardFeedbackMiss
                    }`}
                    data-result={isMatch ? "match" : "miss"}
                  >
                    <strong>
                      {isMatch ? "✓ Matches the rule" : "↻ Re-check the rule"} (
                      {item.factor}):
                    </strong>{" "}
                    {isMatch ? item.matchText : item.missText}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.labFooter}>
          <p className="micro" style={{ margin: 0 }}>
            Illustrative workplace and everyday scenarios graded by the
            lesson&apos;s single decision rule (no live model call).
          </p>
          <button
            type="button"
            onClick={handleReset}
            disabled={sortedCount === 0}
          >
            Reset sorting
          </button>
        </div>

        <div
          className={styles.liveRegion}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>
      </div>
    </div>
  );
}
