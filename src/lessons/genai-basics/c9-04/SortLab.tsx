"use client";
import { useId, useState } from "react";
import styles from "./lesson.module.css";

type Role = "State" | "Plan" | "Memory" | "Weights";
type Life =
  | "Ends with this run"
  | "Survives a pause or crash of this run"
  | "Available to later runs"
  | "Fixed in the model until a separate training process";

const roles: Role[] = ["State", "Plan", "Memory", "Weights"];
const lives: Life[] = [
  "Ends with this run",
  "Survives a pause or crash of this run",
  "Available to later runs",
  "Fixed in the model until a separate training process",
];

type Item = {
  text: string;
  role: Role;
  life: Life;
  roleWrong: Partial<Record<Role, string>>;
  lifeWrong: Partial<Record<Life, string>>;
  explanation: string;
};

// Wrong-choice feedback avoids the capitalised role labels and the lifetime phrases,
// so it does not give the answer away. Correct answers show the explanation.
const items: Item[] = [
  {
    text: "A risk score the run worked out for one clause, held in its working data.",
    role: "State",
    life: "Ends with this run",
    roleWrong: {
      Plan: "A plan is a list of next steps. A score is not a list of intended steps.",
      Memory:
        "Information kept outside working data counts as memory. This score is in working data, not in a store.",
      Weights:
        "The model's own numbers are weights. A score the run worked out is not one of them.",
    },
    lifeWrong: {
      "Survives a pause or crash of this run":
        "A pause or crash would need a saved copy. This score is in working data, not a saved copy.",
      "Available to later runs":
        "Only information kept in a store reaches later runs. This score is in working data.",
      "Fixed in the model until a separate training process":
        "A score the run worked out is not part of the model's numbers, which a training process fixes.",
    },
    explanation:
      "The run works out this score and holds it in working data. It lasts only as long as the run.",
  },
  {
    text: "The list of documents the run still has to check, in its working data.",
    role: "Plan",
    life: "Ends with this run",
    roleWrong: {
      State:
        "Facts and results the run holds are state. Being held in working data does not settle it. Ask what the item says the run will do next.",
      Memory:
        "Information kept outside working data counts as memory. This list is in working data.",
      Weights:
        "The model's own numbers are weights. A to-do list is not one of them.",
    },
    lifeWrong: {
      "Survives a pause or crash of this run":
        "A checkpoint is what lets a list survive a pause or crash. Nothing here says a checkpoint copied this list.",
      "Available to later runs":
        "Later runs read only what is kept outside working data. This list is in working data only.",
      "Fixed in the model until a separate training process":
        "A to-do list does not change the model's numbers. Only a training process does that.",
    },
    explanation:
      "A list of intended next steps is a plan. It sits in working data, so it ends with the run.",
  },
  {
    text: "A copy of the working data written to disk after the review step, so the run can continue after a crash.",
    role: "Memory",
    life: "Survives a pause or crash of this run",
    roleWrong: {
      State:
        "A fact held in working data is state. This copy is written to disk, outside working data.",
      Plan: "A plan is a list of next steps. A copy of working data is not a list of steps.",
      Weights:
        "The model's own numbers are weights. A saved copy of working data is not one of them.",
    },
    lifeWrong: {
      "Ends with this run":
        "A copy on disk can outlive the run's working data, so it does not end with the run.",
      "Available to later runs":
        "A checkpoint is normally used by the same run. It is not what later runs read.",
      "Fixed in the model until a separate training process":
        "Only training fixes numbers in the model. A saved copy of working data does not do that.",
    },
    explanation:
      "A checkpoint is saved outside working data so the same run can resume after a pause or crash. It does not change the model.",
  },
  {
    text: "The client's billing contact, saved in a store that every future review reads.",
    role: "Memory",
    life: "Available to later runs",
    roleWrong: {
      State:
        "What the run is working with counts as state. This contact has a use beyond the current work.",
      Plan: "A plan is what the run intends next. A saved contact is not a next step.",
      Weights:
        "The model's own numbers are weights. A saved contact is kept in a store, not in the model.",
    },
    lifeWrong: {
      "Ends with this run": "This contact can outlast the run.",
      "Survives a pause or crash of this run":
        "A checkpoint is normally used by the same run, so it is not the right kind of record for this contact.",
      "Fixed in the model until a separate training process":
        "Only training fixes numbers in the model. A store entry is not part of the model.",
    },
    explanation:
      "A store entry is kept outside the run, so future reviews can read it.",
  },
  {
    text: "The model's learned numbers, which only a separate training process changes.",
    role: "Weights",
    life: "Fixed in the model until a separate training process",
    roleWrong: {
      State:
        "A fact the run holds while it works is state. A run's working data does not include the model's numbers.",
      Plan: "A plan is what the run intends next. The model's numbers are not a list of steps.",
      Memory:
        "Information kept in a store or a checkpoint counts as memory. These numbers are part of the model, not kept by the run.",
    },
    lifeWrong: {
      "Ends with this run":
        "A single run does not own these numbers, so it does not set how long they last.",
      "Survives a pause or crash of this run":
        "A checkpoint saves a run's working data. These numbers are part of the model, not the run.",
      "Available to later runs":
        "These numbers are part of the model, not an entry the system saved for later runs.",
    },
    explanation:
      "The model's numbers change through a separate training process. A run does not change them.",
  },
];

type Answer = { role?: Role; life?: Life };

export function SortLab() {
  const [answers, setAnswers] = useState<Answer[]>(items.map(() => ({})));
  const uid = useId();

  const score = answers.reduce(
    (total, answer, i) =>
      total +
      (answer.role === items[i].role ? 1 : 0) +
      (answer.life === items[i].life ? 1 : 0),
    0,
  );

  function choose(i: number, key: keyof Answer, value: Role | Life) {
    setAnswers((prev) =>
      prev.map((a, j) => (j === i ? { ...a, [key]: value } : a)),
    );
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHead}>
        <strong>Sorting lab</strong>
        <span className="micro">Each item needs a role and a lifetime.</span>
      </div>
      <ol className={styles.items}>
        {items.map((item, i) => {
          const answer = answers[i];
          const feedbackId = `${uid}-feedback-${i}`;
          const roleDone = answer.role !== undefined;
          const lifeDone = answer.life !== undefined;
          const wrongRole = roleDone && answer.role !== item.role;
          const wrongLife = lifeDone && answer.life !== item.life;
          const roleOk = roleDone && !wrongRole;
          const lifeOk = lifeDone && !wrongLife;
          const correctBoth = roleOk && lifeOk;
          const messages: string[] = [];
          if (roleOk)
            messages.push(
              lifeDone
                ? "Role is right."
                : "Role is right. Now choose a lifetime.",
            );
          if (lifeOk)
            messages.push(
              roleDone
                ? "Lifetime is right."
                : "Lifetime is right. Now choose a role.",
            );
          if (wrongRole) messages.push(item.roleWrong[answer.role!] ?? "");
          if (wrongLife) messages.push(item.lifeWrong[answer.life!] ?? "");
          if (correctBoth) messages.push(item.explanation);
          return (
            <li className={styles.item} key={item.text}>
              <p className={styles.itemText}>{item.text}</p>
              <fieldset
                className={styles.question}
                aria-describedby={feedbackId}
                aria-label={`Role: what kind of information is it? ${item.text}`}
              >
                <legend>Role: what kind of information is it?</legend>
                <div className={styles.choices}>
                  {roles.map((role) => (
                    <label className={styles.choice} key={role}>
                      <input
                        type="radio"
                        name={`${uid}-role-${i}`}
                        checked={answer.role === role}
                        onChange={() => choose(i, "role", role)}
                      />
                      <span>{role}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset
                className={styles.question}
                aria-describedby={feedbackId}
                aria-label={`Lifetime: how long does it last? ${item.text}`}
              >
                <legend>Lifetime: how long does it last?</legend>
                <div className={styles.choices}>
                  {lives.map((life) => (
                    <label className={styles.choice} key={life}>
                      <input
                        type="radio"
                        name={`${uid}-life-${i}`}
                        checked={answer.life === life}
                        onChange={() => choose(i, "life", life)}
                      />
                      <span>{life}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p
                id={feedbackId}
                aria-live="polite"
                className={styles.itemFeedback}
                data-ok={correctBoth ? "true" : "false"}
              >
                {messages.filter(Boolean).length > 0
                  ? (correctBoth
                      ? "✓ Correct. "
                      : wrongRole || wrongLife
                        ? "↻ Not quite. "
                        : "") + messages.filter(Boolean).join(" ")
                  : ""}
              </p>
            </li>
          );
        })}
      </ol>
      <div className={styles.score}>
        <span data-testid="score">{score} of 10 correct</span>
        <button type="button" onClick={() => setAnswers(items.map(() => ({})))}>
          Reset
        </button>
      </div>
    </div>
  );
}
