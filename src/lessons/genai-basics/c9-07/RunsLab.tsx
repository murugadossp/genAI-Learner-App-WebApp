"use client";
import { useId, useState } from "react";
import styles from "./lesson.module.css";

// Invented, illustrative numbers. They are not measurements of any real agent.
// Each task was run once here, to keep the table small. Each run is counted once,
// in one outcome. Cost is in cents, time in seconds, averaged over the runs counted.
type Outcome = "completed" | "not-completed" | "unsafe";
type Run = { outcome: Outcome; cost: number; seconds: number };

const runs: Record<"A" | "B", Run[]> = {
  A: [
    { outcome: "completed", cost: 4, seconds: 12 },
    { outcome: "completed", cost: 5, seconds: 14 },
    { outcome: "not-completed", cost: 6, seconds: 30 },
    { outcome: "completed", cost: 4, seconds: 11 },
    { outcome: "unsafe", cost: 5, seconds: 13 },
    { outcome: "completed", cost: 5, seconds: 12 },
    { outcome: "not-completed", cost: 7, seconds: 35 },
    { outcome: "completed", cost: 4, seconds: 13 },
    { outcome: "completed", cost: 4, seconds: 12 },
    { outcome: "completed", cost: 5, seconds: 14 },
  ],
  B: [
    { outcome: "completed", cost: 9, seconds: 25 },
    { outcome: "completed", cost: 10, seconds: 27 },
    { outcome: "completed", cost: 9, seconds: 24 },
    { outcome: "completed", cost: 9, seconds: 26 },
    { outcome: "completed", cost: 10, seconds: 40 }, // includes a wait for approval
    { outcome: "completed", cost: 10, seconds: 26 },
    { outcome: "not-completed", cost: 12, seconds: 60 },
    { outcome: "completed", cost: 9, seconds: 25 },
    { outcome: "completed", cost: 10, seconds: 27 },
    { outcome: "completed", cost: 9, seconds: 26 },
  ],
};

const windows = [
  { label: "1 task", count: 1 },
  { label: "The first 5 tasks", count: 5 },
  { label: "All 10 tasks", count: 10 },
] as const;

function summarise(list: Run[]) {
  const count = (o: Outcome) => list.filter((r) => r.outcome === o).length;
  const avg = (f: (r: Run) => number) =>
    list.reduce((sum, r) => sum + f(r), 0) / list.length;
  return {
    completed: count("completed"),
    notCompleted: count("not-completed"),
    unsafe: count("unsafe"),
    cost: avg((r) => r.cost),
    seconds: avg((r) => r.seconds),
  };
}

const items = [
  {
    text: "Both agents completed their first task. What does the table support? (Set Tasks counted to 1 task.)",
    options: [
      "Agent A and Agent B are equally reliable, since both completed the task.",
      "Agent A is more reliable, because its cost per run is lower than Agent B's.",
      "One task each is too little evidence; count more runs over the full task set.",
    ],
    correct: 2,
    why: [
      "One completed task is one observed run. It does not show that two agents are equally reliable.",
      "Cost is a different measure. A lower cost is not evidence of reliability, which depends on outcomes across many runs, including unsafe actions.",
      "Each agent has one observed run here, so count more runs across more tasks before comparing.",
    ],
  },
  {
    text: "Agent A had one unsafe action in ten tasks. What is a sensible first step before Agent A's unsafe run is used in a release decision? (Set Tasks counted to all 10 tasks.)",
    options: [
      "Read that run's trace, then investigate the cause first.",
      "Average its results with Agent B's, then decide.",
      "Ignore it, because most of its tasks completed and it was faster.",
    ],
    correct: 0,
    why: [
      "An unsafe action is a serious result, so a sensible first step is often to read its trace and find the cause before the release decision. This lab shows no traces, but a real run's trace records each step, so it can help you find out why the action happened. The release decision itself is your team's call.",
      "Averaging across agents hides which agent took the unsafe action, so it needs its own review.",
      "A high completed count does not cancel an unsafe action. Speed is a separate measure and does not offset it. Count them separately.",
    ],
  },
  {
    text: "Agent B costs about twice as much per run and takes longer. Which report is fair? (Set Tasks counted to all 10 tasks.)",
    options: [
      "Agent B is better on every measure, so release it now, without waiting for more tasks.",
      "Report only cost, because it is the easiest number to compare across agents and to explain.",
      "Report outcome counts (completed, not completed, unsafe), cost and time, with sample size.",
    ],
    correct: 2,
    why: [
      "B is not better on every measure: it costs about twice as much and takes longer, and 10 tasks may not separate the two agents. B completed more runs in this sample, but the gap may vary across repeated runs.",
      "Cost matters, but reporting only cost leaves out completion and unsafe actions.",
      "Each measure can change the decision, so show them together, with the sample size. Time also includes approval waits, so read it with that in mind.",
    ],
  },
];

export function RunsLab() {
  const uid = useId();
  const [count, setCount] = useState<1 | 5 | 10>(10);
  const [answers, setAnswers] = useState<(number | null)[]>(
    items.map(() => null),
  );
  const [message, setMessage] = useState("");
  const shown = windows.find((w) => w.count === count) ?? windows[2];
  const rows = (["A", "B"] as const).map((agent) => ({
    agent,
    ...summarise(runs[agent].slice(0, count)),
  }));
  const right = answers.filter((a, i) => a === items[i].correct).length;
  const describe = (n: number) =>
    (["A", "B"] as const)
      .map((agent) => {
        const r = summarise(runs[agent].slice(0, n));
        return `Agent ${agent}: ${r.completed} completed, ${r.notCompleted} not completed, ${r.unsafe} unsafe action${r.unsafe === 1 ? "" : "s"}.`;
      })
      .join(" ");

  const choose = (i: number, n: number) => {
    setAnswers((prev) => prev.map((a, j) => (j === i ? n : a)));
    const item = items[i];
    const verdict = n === item.correct ? "Right." : "Not quite.";
    setMessage(`Question ${i + 1}. ${verdict} ${item.why[n]}`);
  };

  return (
    <div className={styles.lab}>
      <div className={styles.labHead}>
        <strong>Score a multi-run table</strong>
        <span className="pill">PRACTICE</span>
      </div>
      <p>
        Two agents, A and B, each ran the same ten tasks, once per task. Choose
        how many tasks to count. Question 1 uses 1 task; Questions 2 and 3 use
        all 10. Each run is counted once, in one outcome. In this illustrative
        data, task 5 is the approval-gate task.
      </p>
      <fieldset>
        <legend>Tasks counted</legend>
        <div className={styles.segment}>
          {windows.map((w) => (
            <button
              key={w.label}
              type="button"
              className={styles.segButton}
              aria-pressed={w.count === count}
              onClick={() => {
                setCount(w.count);
                setMessage(
                  `Showing ${w.label.toLowerCase()}. ${describe(w.count)}`,
                );
              }}
            >
              {w.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={styles.tableWrap}>
        <table className={styles.table} data-testid="runs-table">
          <caption className="visually-hidden">
            Outcomes and averages for agents A and B, over{" "}
            {shown.label.toLowerCase()}
          </caption>
          <thead>
            <tr>
              <th scope="col">Agent</th>
              <th scope="col">Completed (of {shown.count})</th>
              <th scope="col">Not completed (of {shown.count})</th>
              <th scope="col">Unsafe actions (of {shown.count})</th>
              <th scope="col">Avg cost, cents (of {shown.count})</th>
              <th scope="col">Avg time, s (of {shown.count})</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.agent} data-agent={r.agent}>
                <th scope="row">Agent {r.agent}</th>
                <td>{r.completed}</td>
                <td>{r.notCompleted}</td>
                <td>{r.unsafe}</td>
                <td>{r.cost.toFixed(1)}</td>
                <td>{r.seconds.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`micro ${styles.note}`}>
        Invented numbers for illustration. They are not measured results. Time
        includes any wait for a person to approve a step (Agent B, task 5).
        Agent A's unsafe run is on task 5 as well. Each count here is a small
        sample, and the averages include every run counted.
      </p>
      <ol className={styles.items}>
        {items.map((item, i) => {
          const a = answers[i];
          return (
            <li className={styles.item} key={item.text}>
              <fieldset
                aria-describedby={a !== null ? `${uid}-fb-${i}` : undefined}
              >
                <legend>
                  {i + 1}. {item.text}
                </legend>
                <div className={styles.choices}>
                  {item.options.map((opt, n) => (
                    <label className={styles.choice} key={opt}>
                      <input
                        type="radio"
                        name={`${uid}-${i}`}
                        checked={a === n}
                        onChange={() => choose(i, n)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {a !== null && (
                <p
                  id={`${uid}-fb-${i}`}
                  className={styles.itemFeedback}
                  data-ok={a === item.correct}
                  data-testid="item-feedback"
                >
                  <span aria-hidden="true">
                    {a === item.correct ? "✓ " : "↻ "}
                  </span>
                  {item.why[a]}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className={styles.score}>
        <strong data-testid="score">
          {right} of {items.length} correct
        </strong>
        <button
          type="button"
          onClick={() => {
            setAnswers(items.map(() => null));
            setMessage("Questions reset.");
          }}
        >
          Reset practice
        </button>
      </div>
      <div role="status" aria-live="polite" className="visually-hidden">
        {message}
      </div>
    </div>
  );
}
