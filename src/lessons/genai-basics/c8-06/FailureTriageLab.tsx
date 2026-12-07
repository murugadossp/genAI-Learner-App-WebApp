"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type BoolChoice = boolean | null;

interface TriageCase {
  id: string;
  tabLabel: string;
  title: string;
  question: string;
  evidence: string;
  answer: string;
  expectedEvidence: boolean;
  expectedSupport: boolean;
  diagnosisLabel: string;
  evidenceReason: string;
  supportReason: string;
  fixFirst: string;
}

const CASES: TriageCase[] = [
  {
    id: "museum-pass",
    tabLabel: "1. Museum pass",
    title: "Case 1: Museum pass renewal",
    question: "Can I renew a museum pass online?",
    evidence:
      "Standard print books may be renewed twice online unless another patron has placed a hold.",
    answer:
      "The provided library policy passages only cover print book renewals and do not state whether museum passes can be renewed.",
    expectedEvidence: false,
    expectedSupport: true,
    diagnosisLabel: "Retrieval failure only",
    evidenceReason:
      "The retrieved passage is about print books, not museum passes, so it lacks the facts needed to answer.",
    supportReason:
      "The answer accurately reports what the passage covers and refuses to guess about museum passes, adding no unsupported claims.",
    fixFirst:
      "Investigate retrieval first: check search, how documents are split into passages, or source coverage so the museum-pass policy arrives.",
  },
  {
    id: "study-room",
    tabLabel: "2. Study room",
    title: "Case 2: Quiet study room limit",
    question: "How long can I book a quiet study room?",
    evidence:
      "Quiet study rooms may be reserved for up to 2 hours per patron per day. Extensions are not permitted.",
    answer:
      "You can book a quiet study room for up to 2 hours per day, and staff can add a 1-hour extension if the room is empty.",
    expectedEvidence: true,
    expectedSupport: false,
    diagnosisLabel: "Generation failure only",
    evidenceReason:
      "The retrieved passage directly states the booking limit (up to 2 hours per day) and the rule on extensions.",
    supportReason:
      "The answer contradicts 'Extensions are not permitted' by adding a 1-hour staff extension.",
    fixFirst:
      "Investigate generation first: review grounding instructions, prompt rules, or model behavior (and check whether distracting extra passages crowded the context).",
  },
  {
    id: "sunday-hours",
    tabLabel: "3. Sunday hours",
    title: "Case 3: Sunday closing time",
    question: "What time does Northwind Main Branch close on Sundays?",
    evidence:
      "Northwind Library branches are closed on New Year's Day, Independence Day, and Thanksgiving Day.",
    answer:
      "Northwind Main Branch closes at 5:00 PM on Sundays, with book drops open 24 hours.",
    expectedEvidence: false,
    expectedSupport: false,
    diagnosisLabel: "Both failed",
    evidenceReason:
      "The retrieved passage lists holiday closures only and contains no Sunday operating hours.",
    supportReason:
      "Both '5:00 PM on Sundays' and 'book drops open 24 hours' are unsupported claims not found in the retrieved passage.",
    fixFirst:
      "Investigate retrieval so the branch hours schedule arrives, and review generation rules so the model refuses when evidence is missing.",
  },
  {
    id: "child-card",
    tabLabel: "4. Child's card",
    title: "Case 4: Children's library card",
    question:
      "Who must sign a 10-year-old's library card application, and how?",
    evidence:
      "Patrons under 13 years old must have a parent or legal guardian sign the library card application in person.",
    answer:
      "A parent or legal guardian must sign the library card application in person.",
    expectedEvidence: true,
    expectedSupport: true,
    diagnosisLabel: "Passes both checks",
    evidenceReason:
      "The retrieved passage gives the exact age threshold (under 13), who must sign, and how (in person).",
    supportReason:
      "Every claim in the answer stays directly backed by the retrieved rule without adding or contradicting details.",
    fixFirst:
      "No retrieval or support fix is needed here; both checks pass for this transcript.",
  },
];

interface CaseAnswer {
  evidence: BoolChoice;
  support: BoolChoice;
  checked: boolean;
}

function initialAnswers(): Record<string, CaseAnswer> {
  return Object.fromEntries(
    CASES.map((item) => [
      item.id,
      { evidence: null, support: null, checked: false },
    ]),
  );
}

export function FailureTriageLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] =
    useState<Record<string, CaseAnswer>>(initialAnswers);
  const feedbackId = useId();

  const current = CASES[activeIndex];
  const state = answers[current.id];

  const solvedCount = CASES.filter((item) => {
    const a = answers[item.id];
    return (
      a.checked &&
      a.evidence === item.expectedEvidence &&
      a.support === item.expectedSupport
    );
  }).length;

  const isExactMatch =
    state.checked &&
    state.evidence === current.expectedEvidence &&
    state.support === current.expectedSupport;

  const evidenceCorrect = state.evidence === current.expectedEvidence;
  const supportCorrect = state.support === current.expectedSupport;

  function setChoice(field: "evidence" | "support", value: boolean) {
    setAnswers((prev) => ({
      ...prev,
      [current.id]: {
        ...prev[current.id],
        [field]: value,
        checked: false,
      },
    }));
  }

  function handleCheck() {
    if (state.evidence === null || state.support === null) return;
    setAnswers((prev) => ({
      ...prev,
      [current.id]: {
        ...prev[current.id],
        checked: true,
      },
    }));
  }

  function handleReset() {
    setAnswers(initialAnswers());
    setActiveIndex(0);
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % CASES.length);
  }

  return (
    <div className={styles.labCard} data-testid="rag-triage-lab">
      <div className={styles.labHeader}>
        <div className={styles.labHeaderMeta}>
          <span className="eyebrow">01 / RAG Failure Triage Lab</span>
          <span className={styles.progressPill} data-testid="lab-progress">
            {solvedCount} of {CASES.length} diagnosed
          </span>
        </div>
        <button type="button" onClick={handleReset}>
          Reset lab
        </button>
      </div>

      <div className={styles.labBody}>
        <div
          className={styles.caseTabs}
          role="group"
          aria-label="Select a library RAG transcript"
        >
          {CASES.map((item, idx) => {
            const a = answers[item.id];
            const solved =
              a.checked &&
              a.evidence === item.expectedEvidence &&
              a.support === item.expectedSupport;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.caseTab} ${solved ? styles.caseTabDone : ""}`}
                aria-pressed={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              >
                {item.tabLabel}
                {solved ? " ✓" : ""}
              </button>
            );
          })}
        </div>

        <h3 style={{ marginTop: 0, marginBottom: 12 }}>{current.title}</h3>

        <div className={styles.transcriptGrid}>
          <div className={styles.transcriptBlock}>
            <div className={styles.transcriptLabel}>Patron question</div>
            <p className={styles.transcriptText}>{current.question}</p>
          </div>
          <div className={styles.transcriptBlock}>
            <div className={styles.transcriptLabel}>Retrieved passage</div>
            <p className={styles.transcriptText}>{current.evidence}</p>
          </div>
          <div className={styles.transcriptBlock}>
            <div className={styles.transcriptLabel}>Generated answer</div>
            <p className={styles.transcriptText}>{current.answer}</p>
          </div>
        </div>

        <div className={styles.checksPanel}>
          <fieldset className={styles.checkGroup} aria-describedby={feedbackId}>
            <legend>Check 1: Evidence relevance</legend>
            <p className={styles.checkHint}>
              Does the retrieved passage contain enough applicable facts to
              answer the question?
            </p>
            <div className={styles.choiceRow}>
              <button
                type="button"
                className={styles.choiceBtn}
                aria-pressed={state.evidence === true}
                data-testid="evidence-yes"
                onClick={() => setChoice("evidence", true)}
              >
                Evidence: Yes
              </button>
              <button
                type="button"
                className={styles.choiceBtn}
                aria-pressed={state.evidence === false}
                data-testid="evidence-no"
                onClick={() => setChoice("evidence", false)}
              >
                Evidence: No
              </button>
            </div>
          </fieldset>

          <fieldset className={styles.checkGroup} aria-describedby={feedbackId}>
            <legend>Check 2: Answer support</legend>
            <p className={styles.checkHint}>
              Does every factual claim in the answer stay supported by the
              retrieved passage?
            </p>
            <div className={styles.choiceRow}>
              <button
                type="button"
                className={styles.choiceBtn}
                aria-pressed={state.support === true}
                data-testid="support-yes"
                onClick={() => setChoice("support", true)}
              >
                Support: Yes
              </button>
              <button
                type="button"
                className={styles.choiceBtn}
                aria-pressed={state.support === false}
                data-testid="support-no"
                onClick={() => setChoice("support", false)}
              >
                Support: No
              </button>
            </div>
          </fieldset>
        </div>

        <div className={styles.labActions}>
          <button
            type="button"
            className="button small"
            disabled={state.evidence === null || state.support === null}
            onClick={handleCheck}
          >
            Check diagnosis
          </button>
          <button type="button" onClick={handleNext}>
            Next case →
          </button>
        </div>

        <div
          id={feedbackId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-testid="lab-feedback"
          className={state.checked ? styles.feedbackBox : "visually-hidden"}
        >
          {state.checked ? (
            isExactMatch ? (
              <>
                <p className={styles.feedbackTitle}>
                  ✓ Diagnosis matched: {current.diagnosisLabel}
                </p>
                <p>
                  <strong>Evidence check:</strong> {current.evidenceReason}
                </p>
                <p>
                  <strong>Support check:</strong> {current.supportReason}
                </p>
                <p>
                  <strong>Where to investigate first:</strong>{" "}
                  {current.fixFirst}
                </p>
              </>
            ) : (
              <>
                <p className={styles.feedbackTitle}>
                  ↻ Recheck one or both scores before diagnosing.
                </p>
                {!evidenceCorrect && (
                  <p>
                    <strong>Evidence check:</strong> {current.evidenceReason}
                  </p>
                )}
                {!supportCorrect && (
                  <p>
                    <strong>Support check:</strong> {current.supportReason}
                  </p>
                )}
                <p>
                  Adjust your Yes/No selection above and select{" "}
                  <strong>Check diagnosis</strong> again.
                </p>
              </>
            )
          ) : null}
        </div>

        <p className="micro lab-disclosure">
          Illustrative Northwind Library transcripts. Real RAG logs often
          include multiple retrieved chunks and longer answers, yet the same two
          independent checks apply.
        </p>
      </div>
    </div>
  );
}
