"use client";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./lesson.module.css";

type Option = {
  label: string;
  ok: boolean;
  booking?: { seats: number; screen: boolean; from: number; to: number };
  feedback: string;
  action: string;
  result: string[];
};

type Stage = {
  decision: string;
  options: Option[];
};

const goalLine =
  "Goal: book a room for 4 people from 2:00 to 3:00 pm, with a screen.";
const notChecked = "No room has been checked yet.";
const startObserved: string[] = [goalLine, notChecked];

// A room line, possibly already marked as earlier.
const isRoomLine = (o: string) =>
  o.replace(/^Earlier: /, "").startsWith("Room ");

const stages: Stage[] = [
  {
    decision: "No observations yet.",
    options: [
      {
        label: "Search rooms with at least 4 seats",
        ok: true,
        feedback:
          "Right. The search shows which rooms are free and what each one has.",
        action: "search rooms (at least 4 seats)",
        result: [
          "Room 1: 4 seats, screen, booked 2 to 3 pm.",
          "Room 2: 4 seats, no screen, free.",
          "Room 3: 8 seats, screen, free 2 to 3 pm.",
          "Room 5: 6 seats, screen, booked 2 to 3 pm.",
        ],
      },
      {
        label: "Book Room 2 without checking",
        ok: false,
        feedback:
          "Not quite. The agent has verified neither Room 2's availability nor its equipment. A guess can miss a goal condition.",
        action: "book Room 2",
        result: [],
      },
      {
        label: "Tell the user no room is free",
        ok: false,
        feedback:
          "Not quite. No room has been checked, so the agent has no result to report.",
        action: "report to the user",
        result: [],
      },
    ],
  },
  {
    decision: "Latest observation: the search results.",
    options: [
      {
        label: "Book Room 3",
        ok: true,
        feedback:
          "Right. The search showed Room 3 as the only free room with a screen and at least 4 seats. The booking can still fail if someone else takes it first.",
        action: "book Room 3 for 2 to 3 pm",
        result: [
          "Booking failed: Room 3 was taken for 2 to 3 pm a moment ago.",
        ],
      },
      {
        label: "Book Room 2, since it has 4 seats",
        ok: false,
        feedback:
          "Not quite. Room 2 has 4 seats but no screen, so it misses the goal.",
        action: "book Room 2",
        result: [],
      },
      {
        label: "Book Room 1",
        ok: false,
        feedback:
          "Not quite. The latest search shows Room 1 already booked from 2 to 3 pm, so the agent has no evidence it can book it.",
        action: "book Room 1",
        result: [],
      },
    ],
  },
  {
    decision: "Latest observation: the booking failed.",
    options: [
      {
        label: "Search rooms again with the same goal",
        ok: true,
        feedback:
          "Right. The failed booking is a new observation, so the agent looks at what is free now.",
        action: "search rooms (at least 4 seats)",
        result: [
          "Room 1: 4 seats, screen, booked 2 to 3 pm.",
          "Room 2: 4 seats, no screen, free.",
          "Room 3: 8 seats, screen, taken.",
          "Room 5: 6 seats, screen, free 2 to 3 pm. A cancellation just released it.",
        ],
      },
      {
        label: "Book Room 3 again",
        ok: false,
        feedback:
          "Not quite. The newest result says Room 3 is taken. Repeating the same booking ignores it.",
        action: "book Room 3 for 2 to 3 pm",
        result: [],
      },
      {
        label: "Stop and report the failure",
        ok: false,
        feedback:
          "Not quite. The goal is still unmet, and a fresh search can show another free room.",
        action: "report to the user",
        result: [],
      },
    ],
  },
  {
    decision: "Latest observation: the new search results.",
    options: [
      {
        label: "Book Room 5",
        ok: true,
        booking: { seats: 6, screen: true, from: 14, to: 15 },
        feedback:
          "Right. The search showed Room 5 with 6 seats and a screen, free 2 to 3 pm. The booking confirmation makes the goal check pass.",
        action: "book Room 5 for 2 to 3 pm",
        result: ["Booked Room 5, 2 to 3 pm."],
      },
      {
        label: "Book Room 2, since it is free",
        ok: false,
        feedback: "Not quite. Room 2 has no screen, so it misses the goal.",
        action: "book Room 2",
        result: [],
      },
      {
        label: "Stop: no room with a screen is free",
        ok: false,
        feedback:
          "Not quite. The latest search lists Room 5, which has a screen and is free 2 to 3 pm.",
        action: "report to the user",
        result: [],
      },
    ],
  },
];

type Round = {
  decision: string;
  action: string;
  result: string[];
  goal: string;
};

export function LoopLab() {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  // Marks the lab as hydrated so tests can wait for it without React internals.
  useEffect(() => {
    if (rootRef.current) rootRef.current.dataset.hydrated = "true";
  }, []);
  const [stage, setStage] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [observed, setObserved] = useState<string[]>(startObserved);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [done, setDone] = useState(false);
  const focusRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  // Focus moves to the new step after a correct action, Reset, or the end of the
  // run. Only a user action raises focusTick, so mounting never moves focus.
  const [focusTick, setFocusTick] = useState(0);
  useEffect(() => {
    if (focusTick === 0) return;
    (focusRef.current ?? doneRef.current)?.focus();
  }, [focusTick]);
  const finished = done;
  const current = finished ? null : (stages[stage] ?? null);

  const run = () => {
    if (!current || choice === null) return;
    const option = current.options[choice];
    if (!option.ok) {
      setFeedback({ ok: false, text: option.feedback });
      return;
    }
    const b = option.booking;
    const goalMet =
      option.ok &&
      b !== undefined &&
      b.seats >= 4 &&
      b.screen &&
      b.from === 14 &&
      b.to === 15;
    const nextRounds = [
      ...rounds,
      {
        decision: option.label,
        action: option.action,
        result: option.result,
        goal: goalMet ? "met" : "not met yet",
      },
    ];
    setRounds(nextRounds);
    const text = goalMet
      ? option.feedback
      : `${option.feedback} Goal check: not met yet, so the loop goes on.`;
    setFeedback({ ok: true, text });
    setChoice(null);
    if (stage + 1 < stages.length) {
      // Keep earlier results: the loop plans from everything it has seen so far.
      setObserved((prev) => {
        // A fresh room list replaces the old one; other notes are kept.
        const freshRooms = option.result.some((r) => r.startsWith("Room "));
        const kept = prev
          .filter((o) => o !== goalLine && o !== notChecked)
          .filter((o) => !(freshRooms && isRoomLine(o)))
          // Room lines that a new result does not replace are marked as earlier.
          .map((o) => (isRoomLine(o) ? `Earlier: ${o}` : o));
        return [goalLine, ...kept, ...option.result];
      });
    }
    setDone(goalMet);
    setStage(stage + 1);
    setFocusTick((t) => t + 1);
  };

  const reset = () => {
    setFocusTick((t) => t + 1);
    setStage(0);
    setDone(false);
    setChoice(null);
    setRounds([]);
    setObserved(startObserved);
    setFeedback(null);
  };

  return (
    <div className={styles.lab} ref={rootRef}>
      <div className={styles.labHead}>
        <strong>
          Goal: book a room with at least 4 seats and a screen, 2:00 to 3:00 pm
        </strong>
        <span className="pill">PRACTICE</span>
      </div>

      {rounds.length > 0 && (
        <>
          <p className="micro">Run log:</p>
          <ol className={styles.trace} role="list" aria-label="Run log">
            {rounds.map((r, i) => (
              <li className={styles.traceItem} key={`${r.action}-${i}`}>
                <strong>Round {i + 1}.</strong> Decide: {r.decision}. Act:{" "}
                {r.action}.
                {r.result.length > 0 && <> Observe: {r.result.join(" ")}</>}{" "}
                Goal check: {r.goal}.
              </li>
            ))}
          </ol>
        </>
      )}

      {current && (
        <>
          <div
            className={styles.observed}
            ref={focusRef}
            tabIndex={-1}
            data-testid="lab-knowledge"
          >
            <strong>What the agent knows now</strong>
            <ul>
              {observed.map((o, i) => (
                <li key={i}>{o}</li>
              ))}
            </ul>
          </div>
          <fieldset className={styles.choices}>
            <legend>What is the next action? ({current.decision})</legend>
            {current.options.map((option, i) => (
              <label className={styles.choice} key={option.label}>
                <input
                  type="radio"
                  name={`${uid}-stage`}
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
          <div className={styles.actions}>
            <button
              type="button"
              className="button"
              disabled={choice === null}
              onClick={run}
            >
              Run this action →
            </button>
          </div>
        </>
      )}

      {finished && (
        <p className={styles.done} ref={doneRef} tabIndex={-1}>
          Goal check: Room 5 has 6 seats (at least 4), a screen, and is booked
          for 2 to 3 pm. The goal is met, so the loop stops.
        </p>
      )}

      <div
        data-testid="lab-feedback"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={styles.feedback}
        data-ok={feedback?.ok ?? false}
      >
        {feedback && (
          <>
            <span aria-hidden="true">{feedback.ok ? "✓ " : "↻ "}</span>
            {feedback.text}
          </>
        )}
      </div>

      <div className={styles.actions}>
        <span className="micro">
          Each completed round follows four steps: decide, act, observe, check
          the goal.
        </span>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <p className="micro">
        The rooms, times and cancellation are invented for this lesson. Other
        people book and cancel rooms while the agent works, so the room state
        changes between steps on purpose. A real booking system will work
        differently. A wrong choice is not run here: the feedback explains why
        it is a poor next choice given the goal and what the agent knows. The
        lab has no round limit, so it ends only when the goal is met.{" "}
      </p>
    </div>
  );
}
