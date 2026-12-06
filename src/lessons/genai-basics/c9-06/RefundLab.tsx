"use client";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./lesson.module.css";

type Option = {
  label: string;
  ok: boolean;
  feedback: string;
  result: string[];
};

type Stage = {
  id: string;
  situation: string;
  known: string[];
  options: Option[];
  // Shown on the log when the stage is answered correctly.
  logLine: string;
};

const startKnown = [
  "Order A-1043 was charged $40 twice. C-1 is the valid charge; C-2 is the duplicate.",
  "The refund for C-2 timed out. No reply came back.",
  "Builder's limit: 1 retry per step.",
];

const stages: Stage[] = [
  {
    id: "s1",
    situation:
      "Stage 1. The refund for C-2 timed out. No lookup has run. Retries used on the refund: 0 of 1.",
    known: startKnown,
    logLine: "Looked up refunds on C-2.",
    options: [
      {
        label: "Mark the order refunded and move on",
        ok: false,
        feedback:
          "Not quite. Nothing confirms the refund yet, so recording it would be a guess.",
        result: [],
      },
      {
        label: "Look up refunds on C-2",
        ok: true,
        feedback:
          "Right. In this example, a lookup checks the refund record without changing it or moving money, so it shows whether a refund was recorded.",
        result: ["Lookup: refund R-88, $40, recorded on C-2."],
      },
      {
        label: "Retry the refund now",
        ok: false,
        feedback:
          "Not yet. The lookup has not run, so you do not know whether the first request refunded C-2. If it did, a second request that also succeeds would bring the total to $80 for a $40 charge.",
        result: [],
      },
    ],
  },
  {
    id: "s2",
    situation:
      "Stage 2. Latest observation: refund R-88 for $40 is recorded on C-2. The goal also needs the customer told by email.",
    known: [...startKnown, "Lookup: refund R-88, $40, recorded on C-2."],
    logLine: "Recorded R-88 on the order and tried the confirmation email.",
    options: [
      {
        label: "Record R-88 and send the confirmation email",
        ok: true,
        feedback:
          "Right. The refund is already recorded, so the run records it on the order and tries to send the email.",
        result: [
          "Recorded R-88 on the order.",
          "Confirmation email timed out. Retries used: 0 of 1.",
        ],
      },
      {
        label: "Refund C-2 again",
        ok: false,
        feedback:
          "Not quite. R-88 already refunds C-2. A second request could issue a second refund.",
        result: [],
      },
      {
        label: "Stop with no report",
        ok: false,
        feedback:
          "Not quite. The lookup confirmed refund R-88, and the next person needs that result to continue safely.",
        result: [],
      },
    ],
  },
  {
    id: "s3",
    situation:
      "Stage 3. Latest observation: the confirmation email timed out. Retries used: 0 of 1. The builder's policy is to retry the email up to the limit before any handoff.",
    known: [
      ...startKnown,
      "Lookup: refund R-88, $40, recorded on C-2.",
      "Recorded R-88 on the order.",
      "Confirmation email timed out. Retries used: 0 of 1.",
    ],
    logLine: "Retried the confirmation email.",
    options: [
      {
        label: "Refund C-2 again so the email goes out with it",
        ok: false,
        feedback:
          "Not quite. That could be a second refund. An email timeout is not a reason to repeat a refund.",
        result: [],
      },
      {
        label: "Retry the email",
        ok: true,
        feedback:
          "Right. A repeat of the email is harmless here, and it is within the limit.",
        result: ["Email timed out again. Retries used: 1 of 1."],
      },
      {
        label: "Hand off now with a retry left",
        ok: false,
        feedback:
          "Not quite. The builder's policy is to retry the email up to the limit before any handoff.",
        result: [],
      },
    ],
  },
  {
    id: "s4",
    situation:
      "Stage 4. Latest observation: the email timed out again. Retries used: 1 of 1. The limit is reached. A person is available to take over.",
    known: [
      ...startKnown,
      "Lookup: refund R-88, $40, recorded on C-2.",
      "Recorded R-88 on the order.",
      "Email timed out again. Retries used: 1 of 1.",
    ],
    logLine: "Asked a person to take over, with a report.",
    options: [
      {
        label: "Retry the email a second time",
        ok: false,
        feedback:
          "Not quite. The limit is 1 retry per step, and it is used up.",
        result: [],
      },
      {
        label: "Mark the run complete",
        ok: false,
        feedback:
          "Not quite. The goal needs the customer told, and the email is not confirmed, so the run cannot report the goal as met.",
        result: [],
      },
      {
        label:
          "Ask a person to take over, with a report: refund R-88 done, email not confirmed",
        ok: true,
        feedback:
          "Right. The run has used its email retry and hands off to the available person. The report confirms refund R-88 and says the email is unconfirmed. The run ends without confirming that it met the goal.",
        result: ["Handed off: refund R-88 done, email not confirmed."],
      },
    ],
  },
];

export function RefundLab() {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  // Marks the lab as hydrated so tests can wait for it without React internals.
  useEffect(() => {
    if (rootRef.current) rootRef.current.dataset.hydrated = "true";
  }, []);

  const [stage, setStage] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [known, setKnown] = useState<string[]>(stages[0].known);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);
  const [focusTick, setFocusTick] = useState(0);
  const stageRef = useRef<HTMLFieldSetElement>(null);
  const feedbackId = useId();
  const endRef = useRef<HTMLParagraphElement>(null);

  // Focus moves to the new stage after a correct response, Reset, or the end of the run.
  // Only a user action raises focusTick, so mounting never moves focus.
  useEffect(() => {
    if (focusTick === 0) return;
    (endRef.current ?? stageRef.current)?.focus();
  }, [focusTick]);

  const current = finished ? null : (stages[stage] ?? null);

  const run = () => {
    if (!current || choice === null) return;
    const option = current.options[choice];
    if (!option.ok) {
      setFeedback({ ok: false, text: option.feedback });
      return;
    }
    const next = stage + 1;
    const handedOff = next >= stages.length;
    setLog((prev) => [...prev, current.logLine]);
    setFeedback({ ok: true, text: option.feedback });
    setChoice(null);
    if (option.result.length > 0) {
      setKnown((prev) => [...prev, ...option.result]);
    }
    if (handedOff) {
      setFinished(true);
    } else {
      setStage(next);
    }
    setFocusTick((t) => t + 1);
  };

  const reset = () => {
    setFocusTick((t) => t + 1);
    setStage(0);
    setChoice(null);
    setLog([]);
    setKnown(stages[0].known);
    setFeedback(null);
    setFinished(false);
  };

  const groupName = `${uid}-choice`;

  return (
    <div className={styles.lab} ref={rootRef}>
      <div className={styles.labHead}>
        <strong>
          Goal: the customer is refunded once for C-2 and told by email.
        </strong>
        <span className="pill">PRACTICE</span>
      </div>

      {finished ? (
        <p
          ref={endRef}
          tabIndex={-1}
          className={`${styles.done} ${styles.focusable}`}
          data-testid="lab-end"
        >
          The run ended as a handoff, not a success. Refund R-88 is done, and
          the email is not confirmed. A person takes over from here.
        </p>
      ) : current ? (
        <fieldset
          ref={stageRef}
          tabIndex={-1}
          aria-describedby={feedbackId}
          className={`${styles.choices} ${styles.focusable}`}
        >
          <legend>{current.situation}</legend>
          {current.options.map((option, i) => (
            <label className={styles.choice} key={option.label}>
              <input
                type="radio"
                name={groupName}
                checked={choice === i}
                onChange={() => {
                  setChoice(i);
                  setFeedback(null);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
      ) : null}

      {!finished && current && (
        <div className={styles.actions}>
          <button className="button" disabled={choice === null} onClick={run}>
            Run this response →
          </button>
        </div>
      )}

      <div className={styles.known} data-testid="lab-known">
        <strong>What the run knows now</strong>
        <ul>
          {known.map((line, i) => (
            <li key={`${i}-${line}`}>{line}</li>
          ))}
        </ul>
      </div>

      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid="lab-feedback"
      >
        {feedback && (
          <p
            className={styles.feedback}
            data-ok={feedback.ok ? "true" : "false"}
          >
            {feedback.text}
          </p>
        )}
      </div>

      {log.length > 0 && (
        <ol className={styles.log} aria-label="Run log">
          {log.map((line, i) => (
            <li className={styles.logItem} key={`${i}-${line}`}>
              {i + 1}. {line}
            </li>
          ))}
        </ol>
      )}

      <div className={styles.actions}>
        <button className="button" onClick={reset}>
          Reset
        </button>
      </div>
    </div>
  );
}
