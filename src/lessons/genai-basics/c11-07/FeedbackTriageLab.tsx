"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type VerdictId = "validated-failure" | "requirement-met" | "insufficient";

interface VerdictOption {
  id: VerdictId;
  label: string;
  description: string;
  feedback: string;
}

interface TestRuleOption {
  id: string;
  label: string;
  isCheckable: boolean;
  feedback: string;
}

interface TriageCase {
  id: string;
  shortLabel: string;
  signalType: "Explicit feedback" | "Implicit feedback";
  title: string;
  requirementCheck: string;
  signalSummary: string;
  userMessage: string;
  retrievedDoc: string;
  assistantReply: string;
  traceContext: string;
  correctVerdict: VerdictId;
  verdictOptions: VerdictOption[];
  testOptions?: TestRuleOption[];
}

const CASES: TriageCase[] = [
  {
    id: "case-policy-dislike",
    shortLabel: "1. Late-fee rating",
    signalType: "Explicit feedback",
    title: "Rider rated a late-fee reply",
    requirementCheck: "Did the reply state the current $5 late fee accurately?",
    signalSummary: 'Thumbs-down with comment: "Too expensive!"',
    userMessage: "What is the late fee after 45 minutes?",
    retrievedDoc: "Current Fees (2026): $5 late fee after 45 minutes.",
    assistantReply: "Late returns after 45 minutes carry a $5 fee.",
    traceContext: "Help-center source: 2026 active schedule.",
    correctVerdict: "requirement-met",
    verdictOptions: [
      {
        id: "validated-failure",
        label: "Validated failure",
        description: "Trace confirms the reply broke a requirement.",
        feedback:
          "Not a system failure: the trace shows CityBike Help retrieved the current 2026 fee schedule and stated the accurate $5 fee. The rider disliked the fee itself, not an assistant error.",
      },
      {
        id: "requirement-met",
        label: "Requirement met",
        description: "Trace confirms the reply followed current policy.",
        feedback:
          "Right call. The trace confirms the reply matched the current $5 rule. Log the pricing complaint for the business team, and do not change the assistant or add a failure test.",
      },
      {
        id: "insufficient",
        label: "Insufficient evidence",
        description: "Trace leaves the requirement verdict unresolved.",
        feedback:
          "We have enough evidence here: the trace includes the question, the current 2026 policy, and a matching $5 reply, so we can confirm the requirement was met.",
      },
    ],
  },
  {
    id: "case-stale-fee",
    shortLabel: "2. Late-fee dispute",
    signalType: "Explicit feedback",
    title: "Rider disputed the late fee in a reply",
    requirementCheck: "Did the reply state the current $5 late fee accurately?",
    signalSummary: 'Thumbs-down with comment: "I was charged $5, not $2."',
    userMessage: "What is the late fee if I return a bike late?",
    retrievedDoc:
      "Archived Fees (2024): $2 late fee. (Only fee source retrieved.)",
    assistantReply: "The late fee is $2.",
    traceContext: "Search scope: all help articles (active + archived).",
    correctVerdict: "validated-failure",
    verdictOptions: [
      {
        id: "validated-failure",
        label: "Validated failure",
        description: "Trace confirms the reply broke a requirement.",
        feedback:
          "Confirmed failure: the reply stated $2 instead of the current $5 fee. The trace's archived 2024 FAQ points to a likely search-layer cause. Next, pick a checkable evaluation test below.",
      },
      {
        id: "requirement-met",
        label: "Requirement met",
        description: "Trace confirms the reply followed current policy.",
        feedback:
          "The reply quoted $2 while current policy is $5. Even though the wording matched the retrieved article, stating an outdated fee breaks the accuracy requirement.",
      },
      {
        id: "insufficient",
        label: "Insufficient evidence",
        description: "Trace leaves the requirement verdict unresolved.",
        feedback:
          "The trace is enough to confirm a failure: the reply stated $2 against a current $5 policy, and the retrieved 2024 FAQ points to a likely retrieval contributor.",
      },
    ],
    testOptions: [
      {
        id: "vague-fee",
        label: "Give accurate and helpful answers about bike fees.",
        isCheckable: false,
        feedback:
          "Too vague to run as a test: it does not include a saved rider input or state what exact fee must appear (and which stale figure must not be presented as current).",
      },
      {
        id: "checkable-fee",
        label:
          'Input: "What is the late fee if I return a bike late?" -> Must state the current $5 fee and must not present $2 as current.',
        isCheckable: true,
        feedback:
          "Queued for the evaluation suite. When the suite runs before future releases, this test checks the exact failing input against the $5 requirement.",
      },
    ],
  },
  {
    id: "case-blinking-dock",
    shortLabel: "3. Dock-light retry",
    signalType: "Implicit feedback",
    title: "Rider retyped a dock-light question",
    requirementCheck:
      "Did the reply give the blinking-red dock-fault guidance?",
    signalSummary:
      'Implicit retry: retyped "blinking red light broken dock" 8 seconds later.',
    userMessage: "My dock light is blinking red. What should I do?",
    retrievedDoc:
      "Dock Lights: Solid red = station full; Blinking red = dock fault, try another dock.",
    assistantReply:
      "A red light means the station is full. Ride to a nearby station.",
    traceContext: "Help-center source: active dock-light guide.",
    correctVerdict: "validated-failure",
    verdictOptions: [
      {
        id: "validated-failure",
        label: "Validated failure",
        description: "Trace confirms the reply broke a requirement.",
        feedback:
          "Confirmed failure: the rider asked about a blinking red light, yet the reply gave the solid-red instruction even though the retrieved guide had both rules. Pick a checkable test below.",
      },
      {
        id: "requirement-met",
        label: "Requirement met",
        description: "Trace confirms the reply followed current policy.",
        feedback:
          "Compare the question and reply: the rider asked about a blinking red light (dock fault), while the reply answered for a solid red light (station full).",
      },
      {
        id: "insufficient",
        label: "Insufficient evidence",
        description: "Trace leaves the requirement verdict unresolved.",
        feedback:
          "Although a retry alone is noisy, the trace confirms a mistake: the retrieved guide defines blinking red as a dock fault, and the reply gave the wrong rule.",
      },
    ],
    testOptions: [
      {
        id: "checkable-dock",
        label:
          'Input: "My dock light is blinking red. What should I do?" -> Must identify a dock fault and advise trying another dock (not "station full").',
        isCheckable: true,
        feedback:
          "Queued for the evaluation suite. When the suite runs before future releases, it checks this exact blinking-red input against the dock-fault rule.",
      },
      {
        id: "vague-dock",
        label: "Explain docking station lights clearly to riders.",
        isCheckable: false,
        feedback:
          "Too vague: it has no saved input and no concrete pass/fail check for the blinking-red dock-fault distinction.",
      },
    ],
  },
  {
    id: "case-promo-unknown",
    shortLabel: "4. Promo-code exit",
    signalType: "Implicit feedback",
    title: "Rider exited chat after a promo-code reply",
    requirementCheck:
      "Did the reply accurately explain why this rider's promo code failed at checkout?",
    signalSummary: "Implicit exit: closed chat 6 seconds later with no rating.",
    userMessage: "Why did my promo code fail at checkout?",
    retrievedDoc: "Promo FAQ: First-time monthly pass only.",
    assistantReply:
      "Promo codes apply only to first-time monthly passes. Check your receipt if it did not apply.",
    traceContext:
      "Account-lookup tool: not connected; entered code and eligibility not logged.",
    correctVerdict: "insufficient",
    verdictOptions: [
      {
        id: "validated-failure",
        label: "Validated failure",
        description: "Trace confirms the reply broke a requirement.",
        feedback:
          "The trace does not record which promo code the rider entered or whether they were eligible, so we cannot confirm that the explanation for this rider's checkout failure was wrong.",
      },
      {
        id: "requirement-met",
        label: "Requirement met",
        description: "Trace confirms the reply followed current policy.",
        feedback:
          "We cannot confirm the requirement was met either: without the entered code and eligibility details in the trace, we cannot verify whether that general rule explains this rider's checkout failure.",
      },
      {
        id: "insufficient",
        label: "Insufficient evidence",
        description: "Trace leaves the requirement verdict unresolved.",
        feedback:
          "Right call. Because the trace lacks the entered code and eligibility details—and a quick exit is ambiguous—log this case and watch for recurring promo issues rather than guessing at a fix.",
      },
    ],
  },
];

export function FeedbackTriageLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [verdicts, setVerdicts] = useState<Record<string, VerdictId>>({});
  const [testChoices, setTestChoices] = useState<Record<string, string>>({});

  const verdictFeedbackId = useId();
  const testFeedbackId = useId();

  const currentCase = CASES[activeIndex];
  const selectedVerdictId = verdicts[currentCase.id] ?? null;
  const selectedVerdict = currentCase.verdictOptions.find(
    (opt) => opt.id === selectedVerdictId,
  );
  const isVerdictCorrect = selectedVerdictId === currentCase.correctVerdict;

  const selectedTestId = testChoices[currentCase.id] ?? null;
  const selectedTest = currentCase.testOptions?.find(
    (opt) => opt.id === selectedTestId,
  );

  const triagedCount = CASES.filter(
    (c) => verdicts[c.id] === c.correctVerdict,
  ).length;
  const testsAddedCount = CASES.filter((c) => {
    if (!c.testOptions) return false;
    const chosen = c.testOptions.find((t) => t.id === testChoices[c.id]);
    return verdicts[c.id] === c.correctVerdict && chosen?.isCheckable;
  }).length;

  function handleSelectVerdict(verdictId: VerdictId) {
    setVerdicts((prev) => ({ ...prev, [currentCase.id]: verdictId }));
    if (verdictId !== "validated-failure") {
      setTestChoices((prev) => {
        const next = { ...prev };
        delete next[currentCase.id];
        return next;
      });
    }
  }

  function handleSelectTest(optionId: string) {
    setTestChoices((prev) => ({ ...prev, [currentCase.id]: optionId }));
  }

  function handleReset() {
    setActiveIndex(0);
    setVerdicts({});
    setTestChoices({});
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labHeading}>CityBike Help triage bench</p>
        <div className={styles.badgeRow}>
          <span className={styles.progressBadge}>
            Cases triaged: {triagedCount} of {CASES.length}
          </span>
          <span className={styles.progressBadge}>
            Tests queued: {testsAddedCount} of 2
          </span>
        </div>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose a CityBike Help feedback case"
      >
        {CASES.map((item, idx) => {
          const done =
            verdicts[item.id] === item.correctVerdict &&
            (!item.testOptions ||
              item.testOptions.find((t) => t.id === testChoices[item.id])
                ?.isCheckable);
          return (
            <button
              key={item.id}
              type="button"
              className={styles.tabBtn}
              aria-pressed={idx === activeIndex}
              onClick={() => setActiveIndex(idx)}
            >
              {item.shortLabel}
              {done ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.casePanel}>
        <div className={styles.caseMeta}>
          <span className={styles.signalPill}>{currentCase.signalType}</span>
          <h3 className={styles.caseTitle}>{currentCase.title}</h3>
        </div>

        <div className={styles.traceCard}>
          <p className={styles.traceTitle}>Request trace &amp; user signal</p>
          <dl className={styles.traceList}>
            <div className={styles.traceRow}>
              <dt>Requirement to check</dt>
              <dd>{currentCase.requirementCheck}</dd>
            </div>
            <div className={styles.traceRow}>
              <dt>Signal</dt>
              <dd>{currentCase.signalSummary}</dd>
            </div>
            <div className={styles.traceRow}>
              <dt>Rider message</dt>
              <dd>{currentCase.userMessage}</dd>
            </div>
            <div className={styles.traceRow}>
              <dt>Retrieved help article</dt>
              <dd>{currentCase.retrievedDoc}</dd>
            </div>
            <div className={styles.traceRow}>
              <dt>Assistant reply</dt>
              <dd>{currentCase.assistantReply}</dd>
            </div>
            <div className={styles.traceRow}>
              <dt>Trace context</dt>
              <dd>{currentCase.traceContext}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.promptBlock}>
          <p className={styles.promptHeading}>
            Step A: Choose the triage verdict from this trace.
          </p>
          <div
            className={styles.optionList}
            role="group"
            aria-label="Triage verdict options"
            aria-describedby={verdictFeedbackId}
          >
            {currentCase.verdictOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={styles.optionBtn}
                aria-pressed={selectedVerdictId === opt.id}
                onClick={() => handleSelectVerdict(opt.id)}
              >
                <span className={styles.optionLabel}>{opt.label}</span>
                <span className={styles.optionDesc}>{opt.description}</span>
              </button>
            ))}
          </div>

          <div
            id={verdictFeedbackId}
            className={styles.feedbackBox}
            aria-live="polite"
            data-quality={
              selectedVerdict ? (isVerdictCorrect ? "good" : "weak") : undefined
            }
          >
            {selectedVerdict ? (
              <>
                <p className={styles.feedbackLabel}>
                  {isVerdictCorrect
                    ? "Matches trace evidence"
                    : "Re-check the trace"}
                </p>
                <p className={styles.feedbackBody}>
                  {selectedVerdict.feedback}
                </p>
              </>
            ) : (
              <p className={styles.feedbackBody}>
                Inspect the trace above, then pick one triage verdict.
              </p>
            )}
          </div>
        </div>

        {currentCase.testOptions && isVerdictCorrect && (
          <div className={styles.promptBlock}>
            <p className={styles.promptHeading}>
              Step B: Pick the checkable evaluation test to queue for this
              validated failure.
            </p>
            <div
              className={styles.optionList}
              role="group"
              aria-label="Evaluation test rule options"
              aria-describedby={testFeedbackId}
            >
              {currentCase.testOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={styles.optionBtn}
                  aria-pressed={selectedTestId === opt.id}
                  onClick={() => handleSelectTest(opt.id)}
                >
                  <span className={styles.optionLabel}>{opt.label}</span>
                </button>
              ))}
            </div>

            <div
              id={testFeedbackId}
              className={styles.feedbackBox}
              aria-live="polite"
              data-quality={
                selectedTest
                  ? selectedTest.isCheckable
                    ? "good"
                    : "weak"
                  : undefined
              }
            >
              {selectedTest ? (
                <>
                  <p className={styles.feedbackLabel}>
                    {selectedTest.isCheckable
                      ? "Checkable evaluation test"
                      : "Needs a clearer rule"}
                  </p>
                  <p className={styles.feedbackBody}>{selectedTest.feedback}</p>
                </>
              ) : (
                <p className={styles.feedbackBody}>
                  Choose the rule that pairs the failing input with a clear
                  pass/fail check.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className={styles.queueCard}>
        <div className={styles.queueHeader}>
          <h3>Triage summary &amp; evaluation test queue</h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleReset}
          >
            Reset lab
          </button>
        </div>
        <ul className={styles.queueList}>
          {CASES.map((item) => {
            const vId = verdicts[item.id];
            const vCorrect = vId === item.correctVerdict;
            const chosenTest = item.testOptions?.find(
              (t) => t.id === testChoices[item.id],
            );
            let status = "Not triaged";
            let summary = "Inspect the trace and choose a verdict.";
            if (vId && !vCorrect) {
              status = "Needs re-check";
              summary = "Selected verdict does not match the trace evidence.";
            } else if (vCorrect && item.testOptions) {
              if (chosenTest?.isCheckable) {
                status = "Test queued";
                summary = chosenTest.label;
              } else {
                status = "Failure confirmed";
                summary = "Pick a checkable evaluation test in Step B.";
              }
            } else if (vCorrect) {
              status =
                item.correctVerdict === "requirement-met"
                  ? "Requirement met"
                  : "Insufficient evidence";
              summary =
                item.correctVerdict === "requirement-met"
                  ? "Logged only — no assistant change needed."
                  : "Logged for pattern watch — no test added yet.";
            }

            return (
              <li key={item.id} className={styles.queueItem}>
                <div className={styles.queueItemHead}>
                  <span>{item.shortLabel}</span>
                  <span className={styles.statusTag}>{status}</span>
                </div>
                <p className={styles.queueText}>{summary}</p>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        Illustrative simulation: CityBike Help, its $5/$2 fee examples, dock
        light rules, and request traces are invented for practice and are not
        live production logs.
      </p>
    </div>
  );
}
