"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

export const scenarios = [
  {
    id: "stale",
    label: "Old facts",
    situation:
      "The bot quotes last month's return window. The shop changed the window last month, and the bot does not have the updated window.",
    lever: "Retrieval",
    reason:
      "The facts changed. Retrieval fetches the current policy text for each question, so the assistant answers from the current text. Retraining would lag behind the change.",
  },
  {
    id: "format",
    label: "Wrong style",
    situation:
      "The bot writes long paragraphs. Support wants three short bullets. In testing, a clear instruction and one example fix the style.",
    lever: "Prompt",
    reason:
      "The gap is behaviour, and a clear prompt with an example fixes it. Start here, because a prompt change is quick to try and easy to undo.",
  },
  {
    id: "plateau",
    label: "Tone drift",
    situation:
      "After a clear prompt with example replies, replies still sound too formal for the support team's warm, plain tone. That tone is hard to describe in rules, and the team has more example replies written in it.",
    lever: "Fine-tuning",
    reason:
      "The behaviour is still wrong after prompting, and the target style is easier to show than to state. Fine-tuning trains the model on example replies in that tone. First confirm on your test set that the prompt-only version has stopped improving.",
  },
  {
    id: "source",
    label: "Need a source",
    situation:
      "The policy is a long document that changes often, so pasting all of it into every request is not practical. Support needs each answer to show the exact line it came from.",
    lever: "Retrieval",
    reason:
      "Including the matching passage in the request lets the assistant quote it, and gives readers a specific line to check against the document. Without a passage in the request, the model answers only from its training, and its answer cannot be tied to a line.",
  },
  {
    id: "volume",
    label: "Huge volume",
    situation:
      "The same classifier puts each message into one of three categories, and it runs on millions of messages a day. A long prompt is costly at that volume, and the categories never change.",
    lever: "Fine-tuning",
    reason:
      "A smaller model trained on messages whose correct category is already marked can often replace a long prompt. Measure the prompt-only cost and accuracy first, then test the smaller trained model on messages it did not train on.",
  },
] as const;

export function ScenarioLab() {
  const [selected, setSelected] = useState<string>(scenarios[0].id);
  const current = scenarios.find((s) => s.id === selected) ?? scenarios[0];
  return (
    <section className={styles.lab} aria-labelledby="scenario-title">
      <h3 id="scenario-title">Scenario lab</h3>
      <div className={styles.labButtons} role="group" aria-label="Scenarios">
        {scenarios.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={selected === s.id}
            onClick={() => setSelected(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className={styles.labResult} aria-live="polite" aria-atomic="true">
        <p>
          <strong>Situation:</strong> {current.situation}
        </p>
        <p>
          <strong>Best-fit lever:</strong> {current.lever}
        </p>
        <p>{current.reason}</p>
      </div>
    </section>
  );
}
