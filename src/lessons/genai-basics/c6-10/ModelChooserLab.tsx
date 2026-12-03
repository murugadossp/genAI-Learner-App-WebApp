"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type ModelFamilyId = "linear" | "trees" | "neural";

interface CaseScenario {
  id: string;
  shortLabel: string;
  title: string;
  taskSummary: string;
  metricNote?: string;
  clues: {
    data: string;
    signal: string;
    budget: string;
    validation: string;
  };
  bestChoice: ModelFamilyId;
  feedbackByChoice: Record<ModelFamilyId, string>;
}

const MODEL_OPTIONS: { id: ModelFamilyId; title: string; hint: string }[] = [
  {
    id: "linear",
    title: "Linear / logistic baseline",
    hint: "Fast weighted sum with one clear weight per column",
  },
  {
    id: "trees",
    title: "Tree-based ensemble",
    hint: "Many yes-or-no threshold splits combined on tables",
  },
  {
    id: "neural",
    title: "Neural network",
    hint: "Stacked layers for raw grids or smooth multi-feature curves",
  },
];

const CASES: CaseScenario[] = [
  {
    id: "clinic-noshow",
    shortLabel: "Case 1: Clinic",
    title: "Case 1: Clinic appointment no-shows",
    taskSummary:
      "Predict whether a booked patient misses an upcoming clinic visit.",
    clues: {
      data: "Structured table: 1,400 visit rows with 4 clean columns (days booked ahead, past missed visits, SMS confirmed, distance in km).",
      signal:
        "Mostly steady, additive trends—each extra missed visit or unconfirmed reminder nudges no-show risk upward.",
      budget:
        "Small clinic CPU server (< 2 ms prediction limit). Clinic policy requires one inspectable weight per column, and switching away from the baseline requires at least a 3-point validation gain.",
      validation:
        "Assumed shared validation split (validation accuracy): logistic baseline 81% (0.1s CPU train, 0.1 ms pred), tree ensemble 81.5% (1s CPU train, 0.8 ms pred, no single column weight), small dense neural net 79% (15s CPU train, 2 ms pred, no single column weight).",
    },
    bestChoice: "linear",
    feedbackByChoice: {
      linear:
        "Good match. On 1,400 clean additive rows, the logistic baseline hits 81% validation accuracy in 0.1 ms on CPU and gives clinic staff one clear weight per column. Neither heavier option clears the 3-point switch bar or the single-weight rule.",
      trees:
        "Not the best fit here. The tree ensemble scores only 0.5 points higher (81.5% vs 81%), below the clinic's 3-point switch bar, and combining many trees does not give one fixed weight per column.",
      neural:
        "Mismatch. On 1,400 rows, the dense neural network scores lower (79%) than the 81% baseline and cannot provide one simple per-column weight for staff audits.",
    },
  },
  {
    id: "churn-logs",
    shortLabel: "Case 2: Renewal",
    title: "Case 2: Subscription renewal with noisy logs",
    taskSummary: "Predict whether a business customer cancels next month.",
    clues: {
      data: "Structured table: 22,000 account rows with 18 mixed numeric and category columns, including 5 unrelated marketing tags.",
      signal:
        "Sharp threshold interaction: cancellation risk jumps when billing errors exceed 2 AND monthly logins drop below 3.",
      budget:
        "Weekly CPU retraining (< 1 minute limit) and strict < 5 ms CPU prediction latency; single-column weights are not required.",
      validation:
        "Assumed shared validation split (validation accuracy): logistic baseline 71% (0.2s CPU train, 0.1 ms pred), gradient-boosted trees 87% (5s CPU train, 0.8 ms pred), dense neural net 84% (110s GPU train, 6.5 ms CPU pred).",
    },
    bestChoice: "trees",
    feedbackByChoice: {
      linear:
        "Not the best fit. On this validation split, the logistic baseline scored 71%—trailing boosted trees by 16 points (71% vs 87%). Plain linear combinations often struggle when risk jumps at combined cutoffs.",
      trees:
        "Good match. Gradient-boosted trees capture sharp mixed-column thresholds, retrain in 5 seconds on CPU (< 1 min), predict in 0.8 ms (< 5 ms), and lead on validation accuracy (87%).",
      neural:
        "Mismatch on both budget and accuracy. The dense neural network exceeds the 5 ms CPU prediction limit (6.5 ms), uses GPU training, and trails boosted trees by 3 points (84% vs 87%).",
    },
  },
  {
    id: "parcelsort-photos",
    shortLabel: "Case 3: ParcelSort photos",
    title: "Case 3: ParcelSort conveyor carton inspection",
    taskSummary:
      "Flag parcel photos showing crushed corners or torn tape (the ParcelSort vision example).",
    clues: {
      data: "Unstructured images: 220,000 raw color camera images (256 by 256 pixels each), with no pre-built damage columns.",
      signal:
        "Visual patterns—crushed edges and torn tape can appear anywhere inside the image frame.",
      budget:
        "GPU server available with a 12-hour overnight training window; deployed camera box allows up to 15 ms per prediction; per-pixel audit weights are not required.",
      validation:
        "Assumed shared validation photos (validation accuracy): logistic baseline on brightness/color averages 58% (0.5s CPU train, 0.2 ms pred), tree ensemble on those color averages 63% (6s CPU train, 0.7 ms pred), vision neural network on raw pixels 95% (3 hours GPU train within overnight cap, 8 ms pred).",
    },
    bestChoice: "neural",
    feedbackByChoice: {
      linear:
        "Not the best fit. The tested color-average logistic pipeline scored 58% validation accuracy—37 points behind the raw-pixel vision network (95%). Summarizing a photo into color averages drops where dents and edges sit.",
      trees:
        "Not the best fit. The tested color-average tree pipeline scored 63% validation accuracy—32 points behind the raw-pixel vision network (95%). Standard trees do not read 2D pixel grids directly, and color averages drop spatial location.",
      neural:
        "Good match. With 220,000 raw images, overnight GPU training (3 hours inside the 12-hour cap), and 8 ms prediction (< 15 ms), the vision neural network pipeline leads at 95% validation accuracy.",
    },
  },
  {
    id: "fraud-f1",
    shortLabel: "Case 4: Fraud",
    title: "Case 4: Payment fraud screen",
    taskSummary:
      "Flag rare fraudulent checkout orders without flooding genuine buyers with false alarms.",
    metricNote:
      "Metric note: Fraud F1 score (0 to 1, higher is better) combines the share of flagged orders that really were fraud with the share of actual fraud orders caught.",
    clues: {
      data: "Structured table: 9,500 payment rows with 12 mixed columns (order amount, country match, card age in days, and device category).",
      signal:
        "Sharp threshold combinations across amount, card age, and country mismatch.",
      budget:
        "Checkout service runs on CPU with a strict < 3 ms prediction limit. A vendor pitched a large neural network for 'deep-learning accuracy.'",
      validation:
        "Assumed shared validation split (fraud F1 score): logistic baseline 0.68 (0.2s CPU train, 0.1 ms pred), gradient-boosted trees 0.86 (3s CPU train, 0.8 ms pred), dense neural network 0.83 (60s GPU train, 9 ms pred).",
    },
    bestChoice: "trees",
    feedbackByChoice: {
      linear:
        "Too weak here. Although 0.1 ms is fast, the logistic baseline trails on fraud F1 at 0.68—far below 0.86.",
      trees:
        "Good match. Measured results beat hype: boosted trees achieve the highest fraud F1 (0.86) and run in 0.8 ms—well inside the 3 ms CPU checkout limit.",
      neural:
        "Mismatch. Despite the pitch, the dense neural network scores lower on fraud F1 (0.83 vs 0.86) and misses the 3 ms latency budget at 9 ms per prediction.",
    },
  },
  {
    id: "smart-meter",
    shortLabel: "Case 5: Energy curve",
    title: "Case 5: Smart-meter energy forecast",
    taskSummary:
      "Predict next-hour substation electricity demand in kilowatts (kW) from clean weather and meter logs.",
    metricNote:
      "Metric note: Mean absolute error measures the average miss in kilowatts on held-out hours (lower is better).",
    clues: {
      data: "Structured table: 85,000 hourly rows with 10 clean numeric columns (temperature, humidity, hour, and recent meter readings; zero categorical or uninformative tags).",
      signal:
        "Smooth continuous curves across temperature and recent hourly load—no sharp category jumps.",
      budget:
        "GPU training server available (5-minute training cap); substation CPU allows < 10 ms prediction latency; per-column weights are not required.",
      validation:
        "Assumed shared validation split (mean absolute error, lower is better): linear baseline 42 kW (0.4s CPU train, 0.1 ms pred), tree ensemble 29 kW (8s CPU train, 1.5 ms pred), dense neural network 19 kW (90s GPU train within 5-min cap, 4 ms pred).",
    },
    bestChoice: "neural",
    feedbackByChoice: {
      linear:
        "Not the best fit. Although 0.1 ms meets the budget, the tested linear baseline had 42 kW average error—23 kW worse than the neural network (19 kW). Straight-line models often struggle on curved numeric trends.",
      trees:
        "Check Clue 4 carefully. Even though this is a table, the tested tree ensemble left 29 kW error while the dense neural network cut error to 19 kW within the 5-minute training cap and 10 ms prediction limit.",
      neural:
        "Good match. Tables do not always go to trees: on 85,000 clean, smooth numeric rows, the dense neural network cuts error to 19 kW while fitting both the 5-minute training cap (90s) and 10 ms prediction limit (4 ms).",
    },
  },
];

export function ModelChooserLab() {
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [selections, setSelections] = useState<
    Record<string, ModelFamilyId | undefined>
  >({});
  const feedbackId = useId();

  const currentCase = CASES[activeCaseIndex];
  const chosen = selections[currentCase.id];
  const isFit = chosen === currentCase.bestChoice;

  const matchedCount = CASES.filter(
    (item) => selections[item.id] === item.bestChoice,
  ).length;

  function handlePick(choice: ModelFamilyId) {
    setSelections((prev) => ({ ...prev, [currentCase.id]: choice }));
  }

  function handleReset() {
    setSelections({});
    setActiveCaseIndex(0);
  }

  return (
    <div className="lab" data-testid="model-chooser-lab">
      <div className="lab-head">
        <span>01 / Interactive case chooser</span>
        <span>
          {matchedCount} of {CASES.length} cases matched
        </span>
      </div>
      <div className="lab-body">
        <p>
          <strong>Try it in this order:</strong>
        </p>
        <ol className={styles.labSteps}>
          <li>
            Read all four decision-lens clues on the active case card (data,
            signal, budget, and measured validation results).
          </li>
          <li>
            Filter out any candidate that breaks a case constraint (data/audit
            rules, training window, or inference latency limit), then pick the
            remaining candidate with the best score on that case&rsquo;s
            validation metric (keeping the eligible baseline if no eligible
            challenger clears a case&rsquo;s minimum switch bar).
          </li>
          <li>
            Read the constraint feedback, test the remaining cases, or reset the
            lab to try again.
          </li>
        </ol>

        <p className="micro">
          Disclosure: All row counts, policy limits, training times, task
          scores, error figures, and prediction latencies below are invented
          examples assuming all three candidates were evaluated on the same
          held-out validation split for each case.
        </p>

        <div
          className={styles.caseTabs}
          role="group"
          aria-label="Select a scenario case"
        >
          {CASES.map((item, index) => {
            const solved = selections[item.id] === item.bestChoice;
            return (
              <button
                key={item.id}
                type="button"
                className={styles.caseTab}
                aria-pressed={index === activeCaseIndex}
                onClick={() => setActiveCaseIndex(index)}
              >
                {item.shortLabel}
                {solved ? " ✓" : ""}
              </button>
            );
          })}
        </div>

        <div className={styles.casePanel}>
          <div className={styles.caseHeader}>
            <h3>{currentCase.title}</h3>
            <span className="pill">
              Case {activeCaseIndex + 1} of {CASES.length}
            </span>
          </div>
          <p>{currentCase.taskSummary}</p>
          {currentCase.metricNote && (
            <p className="micro">{currentCase.metricNote}</p>
          )}

          <div className={styles.clueCards}>
            <div className={styles.clueCard}>
              <span className={styles.clueLabel}>1. Data shape &amp; size</span>
              <p>{currentCase.clues.data}</p>
            </div>
            <div className={styles.clueCard}>
              <span className={styles.clueLabel}>2. Task &amp; signal</span>
              <p>{currentCase.clues.signal}</p>
            </div>
            <div className={styles.clueCard}>
              <span className={styles.clueLabel}>
                3. Compute, speed &amp; clarity
              </span>
              <p>{currentCase.clues.budget}</p>
            </div>
            <div className={styles.clueCard}>
              <span className={styles.clueLabel}>
                4. Validation vs baseline
              </span>
              <p>{currentCase.clues.validation}</p>
            </div>
          </div>

          <div
            className={styles.choiceGrid}
            role="group"
            aria-label={`Choose a model family for ${currentCase.title}`}
            aria-describedby={feedbackId}
          >
            {MODEL_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={styles.choiceBtn}
                aria-pressed={chosen === option.id}
                onClick={() => handlePick(option.id)}
              >
                <span className={styles.choiceTitle}>{option.title}</span>
                <span className={styles.choiceHint}>{option.hint}</span>
              </button>
            ))}
          </div>

          <div
            id={feedbackId}
            role="status"
            aria-live="polite"
            className={styles.labFeedback}
            data-match={chosen ? (isFit ? "fit" : "mismatch") : "idle"}
            data-testid="lab-feedback"
          >
            {chosen
              ? `${isFit ? "✓ Best fit." : "↻ Check the clues."} ${currentCase.feedbackByChoice[chosen]}`
              : "Select one model family above to check it against all four clues."}
          </div>

          <div className={styles.labFooter}>
            <span className="micro">
              Switching themes or cases keeps your selections until you reset.
            </span>
            <button type="button" onClick={handleReset}>
              Reset lab
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
