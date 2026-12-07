"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

const questions = [
  {
    id: "exact-rules",
    text: "Can the correct answer be written as exact rules that a person can list?",
  },
  {
    id: "exact-record",
    text: "Is the task finding one existing record by an exact key, such as an order number?",
  },
  {
    id: "varied-input",
    text: "Is the input everyday text or patterns that rules cannot list in full?",
  },
  {
    id: "cheap-error",
    text: "If the answer is wrong, is the mistake easy to spot, and cheap and easy to correct, even if mistakes happen often?",
  },
] as const;

type Answers = Record<(typeof questions)[number]["id"], boolean | null>;

const empty: Answers = {
  "exact-rules": null,
  "exact-record": null,
  "varied-input": null,
  "cheap-error": null,
};

// Simplified teaching rule. It is not a complete method.
export function recommend(a: Answers): { label: string; reason: string } {
  if (a["exact-record"] === true)
    return {
      label: "Lookup by exact key",
      reason:
        "You need one existing record found by its exact key, so a lookup is the direct method.",
    };
  if (a["exact-rules"] === true)
    return {
      label: "Rules",
      reason:
        "You can write the decision as explicit steps and test whether they give the expected answers.",
    };
  if (a["varied-input"] === true && a["cheap-error"] === true)
    return {
      label: "AI, with spot checks",
      reason:
        "The input varies, and a wrong answer is easy to spot and cheap to correct, so a model can be tried with spot checks.",
    };
  if (a["varied-input"] === true)
    return {
      label: "AI only with a human check before any consequence",
      reason:
        "The input varies, but a wrong answer may be costly, hard to notice or hard to correct, so a person must check before any consequence.",
    };
  return {
    label: "Not yet: start with manual review",
    reason:
      "Look for steps you can turn into rules, and keep a person on the task until you do.",
  };
}

export function FitTest() {
  const [answers, setAnswers] = useState<Answers>(empty);
  const answered = Object.values(answers).every((v) => v !== null);
  const result = answered ? recommend(answers) : null;

  return (
    <section className={styles.fitTest} aria-labelledby="fit-test-title">
      <h3 id="fit-test-title">Fit test</h3>
      <p className="micro">
        This is a simplified teaching rule, not a complete method. Answer each
        question for one task.
      </p>
      <ol className={styles.fitQuestions}>
        {questions.map((q) => (
          <li key={q.id}>
            <p id={`${q.id}-q`}>{q.text}</p>
            <div
              className={styles.fitButtons}
              role="group"
              aria-labelledby={`${q.id}-q`}
            >
              {([true, false] as const).map((value) => (
                <button
                  key={String(value)}
                  type="button"
                  aria-pressed={answers[q.id] === value}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [q.id]: value }))
                  }
                >
                  {value ? "Yes" : "No"}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.fitResult} aria-live="polite" aria-atomic="true">
        {result ? (
          <>
            <strong>{result.label}</strong>
            <span> {result.reason}</span>
          </>
        ) : (
          <span>Answer all four questions to see a suggestion.</span>
        )}
      </div>
      <button
        type="button"
        className={styles.fitReset}
        onClick={() => setAnswers(empty)}
      >
        Reset
      </button>
    </section>
  );
}
