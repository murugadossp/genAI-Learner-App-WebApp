"use client";
import { useState } from "react";
import styles from "./lesson.module.css";

type WorkloadId = "chat" | "refund" | "faq";
type ModelId = "small" | "mid" | "large";

type ModelSpec = {
  id: ModelId;
  label: string;
  priceCents: number;
  ttftSeconds: number;
  totalSeconds: number;
};

type WorkloadSpec = {
  id: WorkloadId;
  label: string;
  mode: "human" | "background";
  successCriterion: string;
  waitMetricLabel: string;
  maxWaitSeconds: number;
  minSuccessPct: number;
  maxCostPerSuccessCents: number;
  successPctByModel: Record<ModelId, number>;
};

const MODELS: ModelSpec[] = [
  {
    id: "small",
    label: "Budget-Small (2¢/call)",
    priceCents: 2,
    ttftSeconds: 0.3,
    totalSeconds: 1.0,
  },
  {
    id: "mid",
    label: "Balanced-Mid (4¢/call)",
    priceCents: 4,
    ttftSeconds: 0.6,
    totalSeconds: 2.5,
  },
  {
    id: "large",
    label: "Frontier-Large (9¢/call)",
    priceCents: 9,
    ttftSeconds: 1.8,
    totalSeconds: 6.0,
  },
];

const WORKLOADS: WorkloadSpec[] = [
  {
    id: "chat",
    label: "Live order-status chat",
    mode: "human",
    successCriterion:
      "Success = returns the right status for the right order on the same 100-message test set.",
    waitMetricLabel: "Time to first visible text",
    maxWaitSeconds: 1.0,
    minSuccessPct: 75,
    maxCostPerSuccessCents: 6,
    successPctByModel: { small: 40, mid: 80, large: 90 },
  },
  {
    id: "refund",
    label: "Refund ticket extraction",
    mode: "background",
    successCriterion:
      "Success = outputs a complete record that passes validation and has the exact refund amount on the same 100-email test set.",
    waitMetricLabel: "Full response wait",
    maxWaitSeconds: 6.0,
    minSuccessPct: 85,
    maxCostPerSuccessCents: 12,
    successPctByModel: { small: 20, mid: 80, large: 90 },
  },
  {
    id: "faq",
    label: "Simple FAQ tagger",
    mode: "background",
    successCriterion:
      "Success = assigns the right category label out of three routine topics on the same 100-question test set.",
    waitMetricLabel: "Full response per question",
    maxWaitSeconds: 2.0,
    minSuccessPct: 80,
    maxCostPerSuccessCents: 3,
    successPctByModel: { small: 80, mid: 80, large: 90 },
  },
];

function formatCents(cents: number): string {
  return Number.isInteger(cents) ? `${cents}¢` : `${cents.toFixed(1)}¢`;
}

export function TradeoffLab() {
  const [workloadId, setWorkloadId] = useState<WorkloadId>("chat");
  const [modelId, setModelId] = useState<ModelId>("small");
  const [streaming, setStreaming] = useState<boolean>(false);

  const workload = WORKLOADS.find((w) => w.id === workloadId) ?? WORKLOADS[0];
  const model = MODELS.find((m) => m.id === modelId) ?? MODELS[0];

  const successPct = workload.successPctByModel[model.id];
  // One paid API call per task (100 calls total), API spend only.
  const costPerSuccessCents = (model.priceCents * 100) / successPct;
  const effectiveWaitSeconds =
    workload.mode === "human" && streaming
      ? model.ttftSeconds
      : model.totalSeconds;

  const waitPass = effectiveWaitSeconds <= workload.maxWaitSeconds;
  const qualityPass = successPct >= workload.minSuccessPct;
  const costPass = costPerSuccessCents <= workload.maxCostPerSuccessCents;
  const allPass = waitPass && qualityPass && costPass;

  const failedReasons: string[] = [];
  if (!qualityPass) {
    failedReasons.push(
      `end-to-end quality (${successPct}% is below the ${workload.minSuccessPct}% target)`,
    );
  }
  if (!waitPass) {
    failedReasons.push(
      `${workload.waitMetricLabel.toLowerCase()} (${effectiveWaitSeconds.toFixed(1)}s exceeds ${workload.maxWaitSeconds.toFixed(1)}s)`,
    );
  }
  if (!costPass) {
    failedReasons.push(
      `cost per successful task (${formatCents(costPerSuccessCents)} exceeds ${formatCents(workload.maxCostPerSuccessCents)})`,
    );
  }

  const streamingNote =
    workload.mode === "human"
      ? streaming
        ? `Streaming ON: assuming immediate screen display, the shopper sees the first words at ${model.ttftSeconds.toFixed(1)}s while the full reply finishes at ${model.totalSeconds.toFixed(1)}s.`
        : `Streaming OFF: the shopper waits until the full reply completes at ${model.totalSeconds.toFixed(1)}s before seeing any text.`
      : `Background job: billing or tagging code must wait for the full response (${model.totalSeconds.toFixed(1)}s) before validating or acting, so toggling streaming ${streaming ? "on" : "off"} does not change the wait in this simplified model.`;

  const verdictHeading = allPass
    ? "Meets all three workload targets."
    : `Misses ${failedReasons.length} of 3 workload targets.`;

  const verdictDetail = allPass
    ? `${model.label} hits the quality bar (${successPct}%), stays within the ${workload.maxWaitSeconds.toFixed(1)}s wait target, and keeps API spend at ${formatCents(costPerSuccessCents)} per successful task.${workload.mode === "background" ? " Either streaming setting passes here because the software waits for the full output." : ""}`
    : `Fails on ${failedReasons.join("; ")}. Try another setup${workload.mode === "human" && !streaming ? " or turn streaming on" : ""}.`;

  function handleReset() {
    setWorkloadId("chat");
    setModelId("small");
    setStreaming(false);
  }

  return (
    <div className={styles.lab}>
      <p className={styles.labNote}>
        <strong>Illustrative simulator:</strong> all prices, timings, and
        success rates below are invented learning figures—not live model
        benchmarks or provider pricing. Calculations assume one paid API call
        per original task (API spend only), immediate display when streaming is
        on, and identical total completion time whether streaming is on or off.
      </p>

      <div className={styles.controlGroup}>
        <p className={styles.controlLabel}>1. Choose a bookstore workload</p>
        <div
          className={styles.buttonRow}
          role="group"
          aria-label="Bookstore workload"
        >
          {WORKLOADS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.choiceBtn}
              aria-pressed={workloadId === item.id}
              onClick={() => setWorkloadId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.workloadCard}>
        <p>
          <strong>Usable-outcome rule:</strong> {workload.successCriterion}
        </p>
        <p>
          <strong>Targets:</strong> quality &ge; {workload.minSuccessPct}% ·{" "}
          {workload.waitMetricLabel.toLowerCase()} &le;{" "}
          {workload.maxWaitSeconds.toFixed(1)}s · cost per success &le;{" "}
          {formatCents(workload.maxCostPerSuccessCents)}
        </p>
      </div>

      <div className={styles.controlGroup}>
        <p className={styles.controlLabel}>2. Choose a model setup</p>
        <div className={styles.buttonRow} role="group" aria-label="Model setup">
          {MODELS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.choiceBtn}
              aria-pressed={modelId === item.id}
              onClick={() => setModelId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.controlGroup}>
        <p className={styles.controlLabel}>3. Choose delivery mode</p>
        <div
          className={styles.buttonRow}
          role="group"
          aria-label="Streaming delivery"
        >
          <button
            type="button"
            className={styles.choiceBtn}
            aria-pressed={!streaming}
            onClick={() => setStreaming(false)}
          >
            Streaming OFF
          </button>
          <button
            type="button"
            className={styles.choiceBtn}
            aria-pressed={streaming}
            onClick={() => setStreaming(true)}
          >
            Streaming ON
          </button>
        </div>
        <p className={styles.labNote}>{streamingNote}</p>
      </div>

      <div className={styles.metricsGrid}>
        <div
          className={styles.metricCard}
          data-status={qualityPass ? "pass" : "fail"}
        >
          <span className={styles.metricTitle}>End-to-end quality</span>
          <span className={styles.metricValue}>{successPct}%</span>
          <span className={styles.metricTarget}>
            Target: &ge; {workload.minSuccessPct}%
          </span>
          <span
            className={styles.badge}
            data-status={qualityPass ? "pass" : "fail"}
          >
            {qualityPass ? "Meets target" : "Below target"}
          </span>
        </div>

        <div
          className={styles.metricCard}
          data-status={waitPass ? "pass" : "fail"}
        >
          <span className={styles.metricTitle}>{workload.waitMetricLabel}</span>
          <span className={styles.metricValue}>
            {effectiveWaitSeconds.toFixed(1)}s
          </span>
          <span className={styles.metricTarget}>
            Target: &le; {workload.maxWaitSeconds.toFixed(1)}s
          </span>
          <span
            className={styles.badge}
            data-status={waitPass ? "pass" : "fail"}
          >
            {waitPass ? "Meets target" : "Too slow"}
          </span>
        </div>

        <div
          className={styles.metricCard}
          data-status={costPass ? "pass" : "fail"}
        >
          <span className={styles.metricTitle}>Cost per successful task</span>
          <span className={styles.metricValue}>
            {formatCents(costPerSuccessCents)}
          </span>
          <span className={styles.metricTarget}>
            Target: &le; {formatCents(workload.maxCostPerSuccessCents)} (
            {model.priceCents}¢/call)
          </span>
          <span
            className={styles.badge}
            data-status={costPass ? "pass" : "fail"}
          >
            {costPass ? "Within budget" : "Over budget"}
          </span>
        </div>
      </div>

      <div
        className={styles.verdict}
        data-pass={allPass ? "true" : "false"}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className={styles.verdictTitle}>{verdictHeading}</p>
        <p className={styles.verdictBody}>{verdictDetail}</p>
      </div>

      <div className={styles.labFooter}>
        <span className="micro">
          {workload.label} · {model.label} · Streaming{" "}
          {streaming ? "ON" : "OFF"}
        </span>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset simulator
        </button>
      </div>
    </div>
  );
}
