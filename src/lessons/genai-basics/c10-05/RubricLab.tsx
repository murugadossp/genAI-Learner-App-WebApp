"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

type Verdict = "pass" | "fail";
type CodeVerdict = Verdict | "not_checked";

interface CriterionDef {
  id: "record" | "question" | "format";
  label: string;
  rule: string;
}

interface LabCase {
  id: string;
  tabLabel: string;
  customerMessage: string;
  orderRecord: string;
  draftReply: string;
  codeCheck: {
    scores: Record<CriterionDef["id"], CodeVerdict>;
    summary: string;
    note: string;
  };
  modelCheck: {
    scores: Record<CriterionDef["id"], Verdict>;
    overall: Verdict;
    note: string;
  };
  humanReview: {
    scores: Record<CriterionDef["id"], Verdict>;
    overall: Verdict;
    reasons: Record<CriterionDef["id"], string>;
  };
  takeaway: string;
}

const CRITERIA: CriterionDef[] = [
  {
    id: "record",
    label: "1. Matches the order record",
    rule: "Every status, date, and delivery note matches the record; no invented dates.",
  },
  {
    id: "question",
    label: "2. Addresses the customer's question",
    rule: "Directly responds to the topic asked about, evaluated separately from factual accuracy.",
  },
  {
    id: "format",
    label: "3. Follows format rules",
    rule: "Includes the exact parcel ID from the record and stays under 60 space-separated words (59 words or fewer).",
  },
];

const CASES: LabCase[] = [
  {
    id: "invented-date",
    tabLabel: "Case 1: Arrival time",
    customerMessage: "When will my parcel arrive?",
    orderRecord:
      "Parcel ID: PKG-402 | Status: Held at depot — apartment number missing | Delivery date: Not scheduled",
    draftReply:
      "Hi! Parcel PKG-402 is on track and will arrive at your door tomorrow afternoon. Thanks for your patience with us.",
    codeCheck: {
      scores: {
        record: "not_checked",
        question: "not_checked",
        format: "pass",
      },
      summary: "Format only: Pass (2 criteria not checked)",
      note: "PKG-402 is present and the reply is well under 60 words. The code check does not inspect whether the delivery promise matches the record.",
    },
    modelCheck: {
      scores: { record: "fail", question: "pass", format: "pass" },
      overall: "fail",
      note: "Flags the invented tomorrow afternoon delivery against the unscheduled depot hold.",
    },
    humanReview: {
      scores: { record: "fail", question: "pass", format: "pass" },
      overall: "fail",
      reasons: {
        record:
          "promises delivery tomorrow afternoon, but the record says held at depot with no scheduled date.",
        question: "directly responds to the arrival-timing question.",
        format: "includes PKG-402 and stays under 60 words.",
      },
    },
    takeaway:
      "A reply can pass every format code check and still contradict the order record.",
  },
  {
    id: "missing-id",
    tabLabel: "Case 2: Stuck parcel",
    customerMessage: "Why hasn't my parcel moved since Tuesday?",
    orderRecord:
      "Parcel ID: PKG-402 | Status: Held at depot — apartment number missing | Delivery date: Not scheduled",
    draftReply:
      "Your parcel is currently held at our depot because the apartment number is missing. Please reply with your apartment number so we can schedule delivery.",
    codeCheck: {
      scores: {
        record: "not_checked",
        question: "not_checked",
        format: "fail",
      },
      summary: "Format only: Fail (2 criteria not checked)",
      note: "Catches the missing parcel ID immediately, cheaply, and repeatably.",
    },
    modelCheck: {
      scores: { record: "pass", question: "pass", format: "fail" },
      overall: "fail",
      note: "Agrees with the code check on the missing ID and confirms the explanation matches the record.",
    },
    humanReview: {
      scores: { record: "pass", question: "pass", format: "fail" },
      overall: "fail",
      reasons: {
        record:
          "accurately reports the depot hold and missing apartment number without inventing a date.",
        question: "explains why the parcel has not moved.",
        format: "omits PKG-402 even though it stays under 60 words.",
      },
    },
    takeaway:
      "Code checks shine on clear mechanical rules like required IDs and word limits.",
  },
  {
    id: "polished-dodge",
    tabLabel: "Case 3: Address change",
    customerMessage:
      "Can you change the delivery address to my office instead?",
    orderRecord:
      "Parcel ID: PKG-718 | Status: In transit to Elm Street | Address change: Allowed until 6 PM today via tracking link",
    draftReply:
      "Thank you for reaching out! Parcel PKG-718 is currently in transit to Elm Street. We appreciate your order and are working hard to get it to you safely and smoothly.",
    codeCheck: {
      scores: {
        record: "not_checked",
        question: "not_checked",
        format: "pass",
      },
      summary: "Format only: Pass (2 criteria not checked)",
      note: "PKG-718 is present and the reply is under 60 words; code checks do not check whether the question was answered.",
    },
    modelCheck: {
      scores: { record: "pass", question: "pass", format: "pass" },
      overall: "pass",
      note: "Illustrative uncalibrated judge: marks Pass on criterion 2 because the tone is polite and quotes a real status, even though it ignores the address-change question. Calibration step: compare against the example human review, tighten criterion 2 to require answering the exact request (such as the 6 PM link rule), and re-check the revised grader on other human-reviewed cases.",
    },
    humanReview: {
      scores: { record: "pass", question: "fail", format: "pass" },
      overall: "fail",
      reasons: {
        record: "accurately states PKG-718 is in transit to Elm Street.",
        question:
          "never says whether the address can be changed or mentions the 6 PM tracking link.",
        format: "includes PKG-718 and stays under 60 words.",
      },
    },
    takeaway:
      "An uncalibrated model-based check can be swayed by polite, accurate-sounding text that dodges the user's question.",
  },
  {
    id: "solid-reply",
    tabLabel: "Case 4: Porch drop-off",
    customerMessage: "Can the driver leave my parcel on the porch if I am out?",
    orderRecord:
      "Parcel ID: PKG-905 | Status: Out for delivery today | Safe-place note: Porch drop-off allowed",
    draftReply:
      "Yes. Parcel PKG-905 is out for delivery today, and your order record allows porch drop-off if you are not home when the driver arrives.",
    codeCheck: {
      scores: {
        record: "not_checked",
        question: "not_checked",
        format: "pass",
      },
      summary: "Format only: Pass (2 criteria not checked)",
      note: "Confirms PKG-905 and word count, while leaving factual accuracy and relevance to other checks.",
    },
    modelCheck: {
      scores: { record: "pass", question: "pass", format: "pass" },
      overall: "pass",
      note: "Agrees with the example human review on all three criteria.",
    },
    humanReview: {
      scores: { record: "pass", question: "pass", format: "pass" },
      overall: "pass",
      reasons: {
        record:
          "matches both the out-for-delivery status and the porch drop-off note.",
        question: "directly answers the porch drop-off question.",
        format: "includes PKG-905 and stays under 60 words.",
      },
    },
    takeaway:
      "When all three criteria pass, the reply satisfies the format rules and the customer's actual need.",
  },
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function formatVerdict(v: Verdict | CodeVerdict): string {
  if (v === "pass") return "Pass";
  if (v === "fail") return "Fail";
  return "Not checked";
}

type UserScores = Partial<Record<CriterionDef["id"], Verdict>>;

export function RubricLab() {
  const [caseIndex, setCaseIndex] = useState(0);
  const [scoresByCase, setScoresByCase] = useState<Record<string, UserScores>>(
    {},
  );
  const [revealedByCase, setRevealedByCase] = useState<Record<string, boolean>>(
    {},
  );

  const activeCase = CASES[caseIndex];
  const userScores = scoresByCase[activeCase.id] ?? {};
  const isRevealed = Boolean(revealedByCase[activeCase.id]);
  const allMarked = CRITERIA.every((c) => userScores[c.id] !== undefined);
  const wordCount = countWords(activeCase.draftReply);

  const userOverall: Verdict | null = allMarked
    ? CRITERIA.every((c) => userScores[c.id] === "pass")
      ? "pass"
      : "fail"
    : null;

  const matchesHuman =
    allMarked &&
    CRITERIA.every(
      (c) => userScores[c.id] === activeCase.humanReview.scores[c.id],
    );

  function setCriterion(id: CriterionDef["id"], verdict: Verdict) {
    setScoresByCase((prev) => ({
      ...prev,
      [activeCase.id]: {
        ...(prev[activeCase.id] ?? {}),
        [id]: verdict,
      },
    }));
  }

  function revealComparison() {
    setRevealedByCase((prev) => ({ ...prev, [activeCase.id]: true }));
  }

  function resetCurrentCase() {
    setScoresByCase((prev) => {
      const next = { ...prev };
      delete next[activeCase.id];
      return next;
    });
    setRevealedByCase((prev) => ({ ...prev, [activeCase.id]: false }));
  }

  return (
    <div className={styles.lab} data-testid="rubric-lab">
      <p className={styles.labNote}>
        Illustrative examples invented for this lesson (not a live AI model).
        Overall Pass requires passing all three rubric criteria.
      </p>

      <div
        className={styles.caseTabs}
        role="group"
        aria-label="Choose a sample reply"
      >
        {CASES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={styles.caseTab}
            aria-pressed={idx === caseIndex}
            onClick={() => setCaseIndex(idx)}
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      <div className={styles.caseCard}>
        <p className={styles.caseRow}>
          <strong>Customer message:</strong> &ldquo;{activeCase.customerMessage}
          &rdquo;
        </p>
        <p className={styles.caseRow}>
          <strong>Order record:</strong> {activeCase.orderRecord}
        </p>
        <div>
          <p className={styles.caseRow}>
            <strong>Draft reply to score:</strong>
          </p>
          <blockquote className={styles.replyQuote}>
            {activeCase.draftReply}
          </blockquote>
          <p className={styles.wordMeta}>
            Word count: {wordCount} words (rule: under 60 words)
          </p>
        </div>
      </div>

      <div className={styles.rubricList}>
        {CRITERIA.map((criterion) => {
          const current = userScores[criterion.id];
          return (
            <div key={criterion.id} className={styles.rubricRow}>
              <div className={styles.criterionInfo}>
                <span className={styles.criterionTitle}>{criterion.label}</span>
                <span className={styles.criterionHint}>{criterion.rule}</span>
              </div>
              <div
                className={styles.toggleGroup}
                role="group"
                aria-label={criterion.label}
              >
                <button
                  type="button"
                  className={styles.scoreBtn}
                  aria-pressed={current === "pass"}
                  onClick={() => setCriterion(criterion.id, "pass")}
                >
                  Pass
                </button>
                <button
                  type="button"
                  className={styles.scoreBtn}
                  aria-pressed={current === "fail"}
                  onClick={() => setCriterion(criterion.id, "fail")}
                >
                  Fail
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.labActions}>
        <button
          type="button"
          className={styles.actionBtn}
          disabled={!allMarked}
          onClick={revealComparison}
        >
          Compare with graders
        </button>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={resetCurrentCase}
        >
          Reset case
        </button>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {isRevealed && userOverall !== null && (
          <div className={styles.comparison} data-testid="grader-comparison">
            <h3>
              Grader comparison: {activeCase.tabLabel} (Your overall:{" "}
              {formatVerdict(userOverall)})
            </h3>
            <p className={styles.comparisonSummary}>
              {matchesHuman
                ? "Your criterion scores match the example human review."
                : "Your scores differ from the example human review on at least one criterion—check the breakdown below."}{" "}
              {activeCase.takeaway}
            </p>

            <div className={styles.graderGrid}>
              <div className={styles.graderCard}>
                <h4>Code check</h4>
                <p className={styles.graderOverall}>
                  {activeCase.codeCheck.summary}
                </p>
                <ul className={styles.graderList}>
                  {CRITERIA.map((c) => (
                    <li key={c.id}>
                      {c.label.split(". ")[1]}:{" "}
                      <strong>
                        {formatVerdict(activeCase.codeCheck.scores[c.id])}
                      </strong>
                    </li>
                  ))}
                </ul>
                <p className={styles.graderNote}>{activeCase.codeCheck.note}</p>
              </div>

              <div className={styles.graderCard}>
                <h4>Model-based check (illustrative)</h4>
                <p className={styles.graderOverall}>
                  Overall: {formatVerdict(activeCase.modelCheck.overall)}
                </p>
                <ul className={styles.graderList}>
                  {CRITERIA.map((c) => (
                    <li key={c.id}>
                      {c.label.split(". ")[1]}:{" "}
                      <strong>
                        {formatVerdict(activeCase.modelCheck.scores[c.id])}
                      </strong>
                    </li>
                  ))}
                </ul>
                <p className={styles.graderNote}>
                  {activeCase.modelCheck.note}
                </p>
              </div>

              <div className={styles.graderCard}>
                <h4>Example human review</h4>
                <p className={styles.graderOverall}>
                  Overall: {formatVerdict(activeCase.humanReview.overall)}
                </p>
                <ul className={styles.graderList}>
                  {CRITERIA.map((c) => (
                    <li key={c.id}>
                      {c.label.split(". ")[1]}:{" "}
                      <strong>
                        {formatVerdict(activeCase.humanReview.scores[c.id])}
                      </strong>{" "}
                      — {activeCase.humanReview.reasons[c.id]}
                    </li>
                  ))}
                </ul>
                <p className={styles.graderNote}>
                  Shown as one example human judgment: even human reviewers can
                  disagree when a rubric is vague, which is why written
                  pass/fail criteria matter.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
