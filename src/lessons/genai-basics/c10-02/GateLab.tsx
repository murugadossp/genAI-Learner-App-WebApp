"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

// Every number below is INVENTED for teaching. None is a measurement of any
// real model or provider.
export const candidates = [
  {
    name: "Keyword rules (baseline)",
    accuracy: 86,
    reliability: 100,
    costPer1000: 0,
    p95Ms: 5,
  },
  {
    name: "Small model",
    accuracy: 90,
    reliability: 99,
    costPer1000: 2,
    p95Ms: 400,
  },
  {
    name: "Large model",
    accuracy: 93,
    reliability: 99,
    costPer1000: 18,
    p95Ms: 1800,
  },
] as const;

export const maxP95Ms = 1000;
export const minReliability = 98;

export function evaluate(minAccuracy: number, maxCost: number) {
  const rows = candidates.map((c) => {
    const failures: string[] = [];
    if (c.accuracy < minAccuracy) failures.push("accuracy too low");
    if (c.reliability < minReliability) failures.push("too many errors");
    if (c.costPer1000 > maxCost) failures.push("cost too high");
    if (c.p95Ms > maxP95Ms) failures.push("too slow");
    return { ...c, passes: failures.length === 0, failures };
  });
  const passing = rows.filter((r) => r.passes);
  const cheapest = [...passing].sort(
    (a, b) => a.costPer1000 - b.costPer1000,
  )[0];
  return { rows, cheapest };
}

const accuracyOptions = [80, 90, 95];
const costOptions = [1, 5, 20];

export function GateLab() {
  const [minAccuracy, setMinAccuracy] = useState(90);
  const [maxCost, setMaxCost] = useState(20);
  const { rows, cheapest } = evaluate(minAccuracy, maxCost);

  return (
    <section className={styles.lab} aria-labelledby="gate-lab-title">
      <h3 id="gate-lab-title">Gate lab</h3>
      <p className="micro">
        All numbers are invented for teaching. They are not measurements of any
        real model. Cost is per 1,000 accepted messages in invented cost units,
        with retries and human review included. The keyword baseline has no
        per-message fee in this example, and no person reviews its wrong labels.
        Accuracy is the share of the 100 test messages given the correct label;
        a missing or invalid answer counts as wrong.
      </p>
      <div className={styles.labControls}>
        <fieldset className={styles.labFieldset}>
          <legend>Minimum accuracy</legend>
          <div className={styles.labButtons}>
            {accuracyOptions.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={minAccuracy === v}
                onClick={() => setMinAccuracy(v)}
              >
                {v}%
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={styles.labFieldset}>
          <legend>Maximum cost per 1,000 accepted messages</legend>
          <div className={styles.labButtons}>
            {costOptions.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={maxCost === v}
                onClick={() => setMaxCost(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="micro">
        Fixed gates for every row: at least {minReliability}% of requests return
        a valid answer (one of the allowed labels, not an error or timeout), and
        the response time at the 95th percentile is {maxP95Ms} milliseconds (ms)
        or less. That means about 95 in every 100 requests finish within that
        time. Access (whether your data may go to the provider) is a yes-or-no
        gate in a real project; this lab does not model it.
      </p>
      <div
        className={styles.tableWrap}
        role="region"
        aria-label="Candidate comparison table"
        tabIndex={0}
      >
        <table className={styles.labTable}>
          <caption>Candidates on the same 100-message test set</caption>
          <thead>
            <tr>
              <th scope="col">Candidate</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Valid answers</th>
              <th scope="col">Cost per 1,000 accepted</th>
              <th scope="col">Response time (95th percentile)</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} data-testid="gate-row">
                <th scope="row">{r.name}</th>
                <td>{r.accuracy}%</td>
                <td>{r.reliability}%</td>
                <td>{r.costPer1000}</td>
                <td>{r.p95Ms} ms</td>
                <td>
                  {r.passes
                    ? "Passes all gates"
                    : `Fails: ${r.failures.join(", ")}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.labResult} aria-live="polite" aria-atomic="true">
        {cheapest ? (
          <strong>Cheapest passing candidate: {cheapest.name}.</strong>
        ) : (
          <strong>
            No candidate passes every gate. Test more candidates, or revisit a
            gate if the real requirement has changed.
          </strong>
        )}
      </div>
    </section>
  );
}
