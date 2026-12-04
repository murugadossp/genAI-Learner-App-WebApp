"use client";
import { useId, useState } from "react";
import styles from "./lesson.module.css";

const controls = [
  "Run and log",
  "Run after a person approves",
  "Never run from the agent",
] as const;

const items = [
  {
    text: "A customer asks where their parcel is. The agent looks up the shipping status and returns it only to staff. The order record is not changed.",
    answer: 0,
    feedback: [
      "Right. The lookup is in scope, does not change the order record, and shows the result only to staff, so it is Tier 1. It still reads customer data, so logging and access limits still matter.",
      "Not quite. Under this policy, a read that changes no record and reaches only staff is Tier 1, so it does not wait for approval.",
      "Not quite. Looking up a status is in scope and is routine support work. Never running it would stop a normal read.",
    ],
  },
  {
    text: "The agent saves a reply as a draft. Only staff can see it, and staff can edit or delete it before anything is sent.",
    answer: 0,
    feedback: [
      "Right. The draft reaches no customer and moves no money, and staff can delete it.",
      "Not quite. Under this policy, a staff-only draft that reaches no customer and moves no money is Tier 1, so it runs with a log.",
      "Not quite. Saving a staff-only draft is in scope, and staff can delete it. It is not an action to forbid.",
    ],
  },
  {
    text: "The agent sends a reply email to a customer. A person can read the text first, but once the email is delivered it usually cannot be recalled.",
    answer: 1,
    feedback: [
      "Not quite. The email reaches a customer, and under this policy that is enough to need approval. Logging alone is not the control here.",
      "Right. It reaches a customer, so a person approves the exact text and recipient before it is sent.",
      "Not quite. Sending a reply is in scope for this agent. It needs a person's approval, not a ban.",
    ],
  },
  {
    text: "The agent issues a $25 refund to a customer. Money moves, and once the refund completes the shop cannot cancel it.",
    answer: 1,
    feedback: [
      "Not quite. Money moves to a customer, so policy requires a person to approve it first.",
      "Right. It moves money, so a person approves the order and the amount before it runs.",
      "Not quite. A refund is in scope for this agent. Banning it would stop an approved, legitimate refund.",
    ],
  },
  {
    text: "The agent is asked to permanently delete a customer's account and order history. The shop keeps no copy, so the removed data cannot be restored.",
    answer: 2,
    feedback: [
      "Not quite. Logging a deletion records a loss the shop cannot reverse. The action must not run from the agent.",
      "Not quite. The software refuses this at the scope check, so no approval is asked for. Under this policy, approval cannot authorise a deletion the shop cannot restore.",
      "Right. The scope excludes it, so the software refuses it. A person uses an admin process if it is needed.",
    ],
  },
] as const;

export function Lab() {
  const uid = useId();
  const [answers, setAnswers] = useState<(number | null)[]>(
    items.map(() => null),
  );
  const right = answers.filter((a, i) => a === items[i].answer).length;
  const answered = answers.filter((a) => a !== null).length;

  return (
    <div className={styles.lab}>
      <div className={styles.labHead}>
        <strong>Which control fits each action?</strong>
        <span className="pill">Practice</span>
      </div>
      <p className="micro">
        Items A to D are in scope, so the risk tier check decides them. Apply
        the tiers from the gate section. Item E is outside the agent&apos;s
        scope, so the scope check refuses it.
      </p>
      <ol className={styles.items}>
        {items.map((item, i) => {
          const a = answers[i];
          const feedbackId = `${uid}-fb-${i}`;
          return (
            <li className={styles.item} key={item.text}>
              <fieldset aria-describedby={a !== null ? feedbackId : undefined}>
                <legend>
                  {String.fromCharCode(65 + i)}. {item.text}
                </legend>
                <div className={styles.choices}>
                  {controls.map((control, k) => (
                    <label className={styles.choice} key={control}>
                      <input
                        type="radio"
                        name={`${uid}-item-${i}`}
                        checked={a === k}
                        onChange={() =>
                          setAnswers((prev) =>
                            prev.map((v, j) => (j === i ? k : v)),
                          )
                        }
                      />
                      <span>{control}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {a !== null && (
                <p
                  id={feedbackId}
                  className={styles.itemFeedback}
                  data-ok={a === item.answer ? "true" : "false"}
                >
                  {item.feedback[a]}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className={styles.score}>
        <span role="status" aria-live="polite">
          {answered === 0
            ? "Choose a control for each action."
            : `${right} of ${items.length} correct (${answered} answered).`}
        </span>
        <button
          type="button"
          onClick={() => setAnswers(items.map(() => null))}
          disabled={answered === 0}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
