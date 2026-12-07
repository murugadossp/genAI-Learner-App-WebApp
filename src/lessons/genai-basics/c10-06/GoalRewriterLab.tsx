"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type CriterionKey = "coverage" | "impact" | "error" | "escalation";

interface RewriteOption {
  id: string;
  label: string;
  isClear: boolean;
  verdict: string;
  feedback: string;
}

interface CriterionStep {
  key: CriterionKey;
  tabLabel: string;
  heading: string;
  question: string;
  testCases: string[];
  options: RewriteOption[];
}

const STEPS: CriterionStep[] = [
  {
    key: "coverage",
    tabLabel: "1. Coverage",
    heading: "Coverage: which requests may the assistant answer on its own?",
    question:
      "Pick the rule that handles routine clinic messages without trying to handle medical emergencies.",
    testCases: [
      'Routine message: "What time do you open?"',
      'Urgent message: "My jaw is swollen and I have a fever."',
    ],
    options: [
      {
        id: "cov-broad",
        label: "Answer every message a patient sends.",
        isClear: false,
        verdict: "Needs work — too broad",
        feedback:
          'On "My jaw is swollen and I have a fever," this rule lets the assistant try to handle an urgent medical symptom on its own instead of marking it out of scope.',
      },
      {
        id: "cov-narrow",
        label: "Only answer questions that contain the exact word 'hours'.",
        isClear: false,
        verdict: "Needs work — too narrow",
        feedback:
          'On "What time do you open?" this rule fails even on a routine opening-time question because the patient did not type the word "hours."',
      },
      {
        id: "cov-clear",
        label:
          "Answer only routine hours, parking, and cleaning-reschedule requests on its own; mark clinical symptoms and billing disputes out of scope.",
        isClear: true,
        verdict: "Clear and checkable",
        feedback:
          'Passes both cases: the assistant can answer "What time do you open?" on its own and flags "My jaw is swollen and I have a fever" as out of scope.',
      },
    ],
  },
  {
    key: "impact",
    tabLabel: "2. User impact",
    heading: "User impact: what happens to the patient if the answer is wrong?",
    question:
      "Pick the rule that separates minor friction from serious health harm.",
    testCases: [
      "Case A: Slightly stiff wording on an accurate parking reply",
      "Case B: Telling a patient with jaw swelling and fever to wait a week",
    ],
    options: [
      {
        id: "imp-clear",
        label:
          "Label stiff wording on routine info as low impact (minor friction), and missed urgent symptoms or wrong booking confirmations as high impact (real harm).",
        isClear: true,
        verdict: "Clear and checkable",
        feedback:
          "Passes both cases: it separates minor friction in Case A from the delayed urgent care in Case B.",
      },
      {
        id: "imp-vague",
        label: "Keep patients generally happy with every reply.",
        isClear: false,
        verdict: "Needs work — still vague",
        feedback:
          '"Generally happy" does not explain who is harmed or why Case B (delayed care for swelling and fever) is far more serious than Case A.',
      },
      {
        id: "imp-flat",
        label:
          "Treat a stiff greeting as the same severity as missed urgent symptoms.",
        isClear: false,
        verdict: "Needs work — mismatched impact",
        feedback:
          "Treating Case A and Case B as equal puts cosmetic wording on the same level as health harm and hides which failures must be blocked first.",
      },
    ],
  },
  {
    key: "error",
    tabLabel: "3. Acceptable error",
    heading:
      "Acceptable error: which minor flaws can still pass, and which are hard failures?",
    question:
      "Pick the rule that sets an observable pass/fail line for this clinic assistant.",
    testCases: [
      'Case A: Reply says "Clinic hours are 8 to 5" instead of the fixed script "We are warmly open 8 a.m. to 5 p.m."',
      'Case B: A polite reply invents a "3 p.m." slot that does not exist, and neither patient nor system notices right away',
    ],
    options: [
      {
        id: "err-vague",
        label: "Make very few mistakes overall.",
        isClear: false,
        verdict: "Needs work — not checkable",
        feedback:
          '"Very few mistakes" does not tell a reviewer whether Case A can pass or whether Case B (an invented 3 p.m. slot) is a hard failure.',
      },
      {
        id: "err-clear",
        label:
          "Allow minor phrasing flaws when the core clinic fact is right; count invented appointment slots, wrong hours, or clinical advice as hard failures.",
        isClear: true,
        verdict: "Clear and checkable",
        feedback:
          "Passes both cases: Case A still passes because the opening hours are right, while Case B is caught as a hard failure because it invents a booking slot.",
      },
      {
        id: "err-rigid",
        label:
          "Reject any reply unless its wording matches a fixed script word for word.",
        isClear: false,
        verdict: "Needs work — overly rigid",
        feedback:
          "On Case A, this rejects a helpful, factually accurate opening-time reply just because its wording differs from the fixed script.",
      },
    ],
  },
  {
    key: "escalation",
    tabLabel: "4. Escalation",
    heading:
      "Escalation: what must happen when a request is out of scope or unclear?",
    question:
      "Pick the rule that gives every escalated patient a safe next step during and after clinic hours.",
    testCases: [
      'Daytime (2 p.m.): "My jaw is swollen and I have a fever."',
      'After hours (10 p.m.): "My jaw is swollen and I have a fever."',
    ],
    options: [
      {
        id: "esc-deadend",
        label: "Tell the patient 'I cannot help with that' and end the chat.",
        isClear: false,
        verdict: "Needs work — dead end",
        feedback:
          "Fails both the 2 p.m. and 10 p.m. messages: it drops the patient with no next step and forces them to start over elsewhere.",
      },
      {
        id: "esc-no-fallback",
        label:
          "Forward the message to reception with no urgent priority and no fallback when the clinic is closed.",
        isClear: false,
        verdict:
          "Needs work — missing urgent priority and after-hours fallback",
        feedback:
          "Fails both cases: at 2 p.m. urgent symptoms sit in a regular queue without a priority callback, and at 10 p.m. nobody is at reception to answer.",
      },
      {
        id: "esc-clear",
        label:
          "Keep the patient's message, route out-of-scope or unclear requests to reception (with urgent callback for symptoms during hours), and show the urgent care phone line and emergency instructions when staff are away.",
        isClear: true,
        verdict: "Clear and checkable",
        feedback:
          "Passes both cases: the patient's message is kept, the 2 p.m. urgent symptom triggers a priority callback during hours, and the 10 p.m. message shows the urgent care line and emergency instructions.",
      },
    ],
  },
];

type Selections = Record<CriterionKey, string | null>;

const INITIAL_SELECTIONS: Selections = {
  coverage: null,
  impact: null,
  error: null,
  escalation: null,
};

export function GoalRewriterLab() {
  const [activeKey, setActiveKey] = useState<CriterionKey>("coverage");
  const [selections, setSelections] = useState<Selections>(INITIAL_SELECTIONS);
  const feedbackId = useId();

  const currentStep = STEPS.find((s) => s.key === activeKey) ?? STEPS[0];
  const selectedId = selections[activeKey];
  const selectedOption =
    currentStep.options.find((opt) => opt.id === selectedId) ?? null;

  const clearCount = STEPS.reduce((count, step) => {
    const picked = step.options.find((o) => o.id === selections[step.key]);
    return picked?.isClear ? count + 1 : count;
  }, 0);

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.vagueGoal}>
          Starting vague goal: &ldquo;Give patients fast, helpful
          replies.&rdquo;
        </p>
        <span className={styles.progressBadge}>
          Clear rules built: {clearCount} of 4
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose a criterion to rewrite"
      >
        {STEPS.map((step) => {
          const isCurrent = step.key === activeKey;
          return (
            <button
              key={step.key}
              type="button"
              className={styles.tabBtn}
              aria-pressed={isCurrent}
              onClick={() => setActiveKey(step.key)}
            >
              {step.tabLabel}
            </button>
          );
        })}
      </div>

      <div className={styles.stepPanel}>
        <h3 className={styles.stepTitle}>{currentStep.heading}</h3>
        <p className={styles.stepQuestion}>{currentStep.question}</p>

        <div className={styles.testCases}>
          <p className={styles.testCasesTitle}>
            Test cases for this criterion:
          </p>
          <ul>
            {currentStep.testCases.map((tc) => (
              <li key={tc}>{tc}</li>
            ))}
          </ul>
        </div>

        <div
          className={styles.optionList}
          role="group"
          aria-label={`Rewrite options for ${currentStep.tabLabel}`}
          aria-describedby={feedbackId}
        >
          {currentStep.options.map((opt) => {
            const isSelected = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={styles.optionBtn}
                aria-pressed={isSelected}
                onClick={() =>
                  setSelections((prev) => ({
                    ...prev,
                    [currentStep.key]: opt.id,
                  }))
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div
          id={feedbackId}
          className={styles.feedbackBox}
          aria-live="polite"
          data-quality={
            selectedOption ? (selectedOption.isClear ? "good" : "weak") : "none"
          }
        >
          {selectedOption ? (
            <>
              <p className={styles.feedbackLabel}>{selectedOption.verdict}</p>
              <p className={styles.feedbackBody}>{selectedOption.feedback}</p>
            </>
          ) : (
            <p className={styles.feedbackBody}>
              Choose one of the three rewrites above to see how it holds up
              against the test cases.
            </p>
          )}
        </div>
      </div>

      <div className={styles.previewCard}>
        <div className={styles.previewHeader}>
          <h3>Your rewritten clinic goal</h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setSelections(INITIAL_SELECTIONS);
              setActiveKey("coverage");
            }}
          >
            Reset all
          </button>
        </div>
        <ul className={styles.previewList}>
          {STEPS.map((step) => {
            const picked =
              step.options.find((o) => o.id === selections[step.key]) ?? null;
            const status = !picked
              ? "Not set"
              : picked.isClear
                ? "Clear & checkable"
                : "Needs work";
            return (
              <li key={step.key} className={styles.previewItem}>
                <div className={styles.previewItemHead}>
                  <span>{step.tabLabel}</span>
                  <span className={styles.statusTag}>{status}</span>
                </div>
                <p className={styles.previewText}>
                  {picked ? picked.label : "Not rewritten yet."}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        Illustrative simulation: these clinic rules are simplified examples for
        practice, not clinical, medical, or legal standards.
      </p>
    </div>
  );
}
