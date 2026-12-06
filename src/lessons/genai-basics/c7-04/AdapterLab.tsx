"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

type Mode = "full" | "adapter";

const BLOCK_COUNT = 6;
const BLOCK_WEIGHTS = 1000;
const ADAPTER_WEIGHTS = 50;
const BASE_TOTAL = BLOCK_COUNT * BLOCK_WEIGHTS;
const ADAPTER_TOTAL = BLOCK_COUNT * ADAPTER_WEIGHTS;

const modes: { id: Mode; label: string }[] = [
  { id: "full", label: "Full fine-tuning" },
  { id: "adapter", label: "Adapter (small add-on)" },
];

const format = (n: number) => n.toLocaleString("en-US");

export function AdapterLab() {
  const [mode, setMode] = useState<Mode>("full");
  const [trained, setTrained] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  // Counts training runs so each announcement differs and screen readers
  // repeat the result when the same mode is trained again.
  const [runs, setRuns] = useState(0);
  const name = "training-method";
  const isFull = mode === "full";

  function changeMode(next: Mode) {
    setMode(next);
    setTrained(false);
    setRuns(0);
    const cleared = trained ? " Training was reset." : "";
    setAnnouncement(
      (next === "full"
        ? "Full fine-tuning selected. Every block is trainable."
        : "Adapter selected. The base blocks are frozen; each block gets a small trainable adapter.") +
        cleared,
    );
  }

  function train() {
    const run = runs + 1;
    setRuns(run);
    setTrained(true);
    setAnnouncement(
      isFull
        ? `Training run ${run} done. All ${BLOCK_COUNT} blocks were updated.`
        : `Training run ${run} done. The base blocks are unchanged; ${BLOCK_COUNT} adapters were updated.`,
    );
  }

  function reset() {
    setRuns(0);
    setTrained(false);
    setAnnouncement("Reset. No training has run yet.");
  }

  const blocks = Array.from({ length: BLOCK_COUNT }, (_, i) => i + 1);

  return (
    <div className={styles.lab} data-testid="adapter-lab">
      <fieldset className={styles.labFieldset}>
        <legend className={styles.labLegend}>Training method</legend>
        <div className={styles.modeRow}>
          {modes.map((m) => (
            <label key={m.id} className={styles.modeOption}>
              <input
                type="radio"
                name={name}
                value={m.id}
                checked={mode === m.id}
                onChange={() => changeMode(m.id)}
              />
              <span>{m.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ol role="list" className={styles.blockList} aria-label="Model blocks">
        {blocks.map((n) => {
          const status = !trained
            ? isFull
              ? "Trainable, not trained yet"
              : "Frozen base block"
            : isFull
              ? "Updated"
              : "Unchanged (frozen)";
          return (
            <li
              key={n}
              className={`${styles.block} ${isFull ? styles.blockTrainable : styles.blockFrozen}`}
              data-testid="lab-block"
              data-status={status}
            >
              <span className={styles.blockName}>Block {n}</span>
              <span className={styles.blockWeights}>
                {format(BLOCK_WEIGHTS)} weights
              </span>
              <span className={styles.blockStatus}>{status}</span>
              {!isFull && (
                <span
                  className={`${styles.adapterTag} ${trained ? styles.adapterTagDone : ""}`}
                >
                  Adapter: {format(ADAPTER_WEIGHTS)} weights,{" "}
                  {trained ? "updated" : "trainable"}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className={styles.counts} aria-live="off">
        {isFull ? (
          <>
            <p>
              Trainable weights: {format(BASE_TOTAL)} of {format(BASE_TOTAL)}{" "}
              base weights (100%).
            </p>
            <p>
              What would be saved: a new full copy of {format(BASE_TOTAL)}{" "}
              weights.
            </p>
          </>
        ) : (
          <>
            <p>
              Trainable weights: {format(ADAPTER_TOTAL)} adapter weights, out of{" "}
              {format(BASE_TOTAL + ADAPTER_TOTAL)} total. Frozen base weights:{" "}
              {format(BASE_TOTAL)}.
            </p>
            <p>
              What would be saved: {format(BLOCK_COUNT)} adapters of{" "}
              {format(ADAPTER_WEIGHTS)} weights each, {format(ADAPTER_TOTAL)} in
              total, kept next to the original model.
            </p>
          </>
        )}
      </div>

      <div className={styles.labActions}>
        <button type="button" className="button" onClick={train}>
          Train on new examples
        </button>
        <button type="button" className="button" onClick={reset}>
          Reset
        </button>
      </div>

      <p className={styles.labNote}>
        Toy numbers, invented for this lab. Real models are much larger, and the
        adapter share depends on the method and design.
      </p>
      <p className={styles.labNote}>Switching the method resets training.</p>

      <p role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </p>
    </div>
  );
}
