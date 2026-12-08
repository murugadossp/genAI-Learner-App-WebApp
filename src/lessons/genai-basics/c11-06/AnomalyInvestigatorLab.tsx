"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

interface MetricReading {
  label: string;
  baseline: string;
  live: string;
  denominator: string;
  shifted: boolean;
}

interface TraceSpan {
  name: string;
  timing: string;
  status: string;
  detail: string;
  flagged?: boolean;
}

interface DiagnosisOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

interface Incident {
  id: string;
  tabLabel: string;
  headline: string;
  metrics: MetricReading[];
  cohortSummary: string;
  traceParent: string;
  spans: TraceSpan[];
  options: DiagnosisOption[];
}

const INCIDENTS: Incident[] = [
  {
    id: "stale-doc",
    tabLabel: "1. Quality drop",
    headline:
      "Sampled quality fell while speed and fallback rate stayed steady.",
    metrics: [
      {
        label: "p95 latency",
        baseline: "1.8 s",
        live: "1.8 s",
        denominator: "All measured requests",
        shifted: false,
      },
      {
        label: "Fallback rate",
        baseline: "2%",
        live: "2%",
        denominator: "All requests",
        shifted: false,
      },
      {
        label: "Sampled quality pass rate",
        baseline: "94%",
        live: "71%",
        denominator: "Scored non-fallback replies",
        shifted: true,
      },
    ],
    cohortSummary:
      "Return-policy questions make up 60% of the scored sample. Stale returns-2024.pdf rose from 2% of return-policy lookups at baseline to 42% live; replies retrieving returns-2024.pdf passed only 8% of quality checks versus 95% for replies using returns-2026.pdf. Model snapshot (v04-01) and customer topic mix did not change.",
    traceParent:
      "Handle request · 1.6 s · HTTP 200 OK · Query: “Can I return a plant after 20 days?”",
    spans: [
      {
        name: "Search store docs",
        timing: "0.3 s",
        status: "OK",
        detail:
          "Retrieved returns-2024.pdf (stale — 30-day rule instead of 14-day rule).",
        flagged: true,
      },
      {
        name: "Draft reply",
        timing: "1.1 s",
        status: "OK",
        detail:
          "Model snapshot v04-01; drafted “Yes, you have 30 days to return it.”",
      },
      {
        name: "Format & check",
        timing: "0.2 s",
        status: "OK",
        detail: "8 words (within 80-word limit); reply sent to customer.",
      },
    ],
    options: [
      {
        id: "data-drift",
        label: "Data drift in retrieved content",
        correct: true,
        feedback:
          "Best-supported diagnosis. Stale returns-2024.pdf jumped from 2% to 42% of return-policy lookups (60% of the scored sample) and replies using it passed only 8% vs. 95% for current docs, while speed and model snapshot stayed steady.",
      },
      {
        id: "model-outage",
        label: "Model outage in Draft reply",
        correct: false,
        feedback:
          "Not supported. HTTP responses stayed 200 OK, p95 latency held at 1.8 s, fallback stayed at 2%, and Draft reply ran normally on snapshot v04-01.",
      },
      {
        id: "input-drift",
        label: "Input drift in customer topics",
        correct: false,
        feedback:
          "Not supported. The baseline-vs-live summary shows customer topic mix did not change; the shift is in which return-policy document retrieval returned.",
      },
    ],
  },
  {
    id: "slow-retrieval",
    tabLabel: "2. Slow replies",
    headline:
      "Latency jumped and handoffs spiked, while scored ordinary replies stayed roughly steady.",
    metrics: [
      {
        label: "p95 latency",
        baseline: "1.8 s",
        live: "6.4 s",
        denominator: "All measured requests",
        shifted: true,
      },
      {
        label: "Fallback rate",
        baseline: "2%",
        live: "19%",
        denominator: "All requests",
        shifted: true,
      },
      {
        label: "Sampled quality pass rate",
        baseline: "94%",
        live: "93%",
        denominator: "Scored non-fallback replies",
        shifted: false,
      },
    ],
    cohortSummary:
      "Across all live requests taking longer than 4.5 s, 88% hit the 4.5 s search timeout inside Search store docs (recording 4.8–6.2 s elapsed including teardown plus a 0.2 s support handoff, pushing overall p95 to 6.4 s). Model snapshot (v04-01), document versions, and topic mix stayed unchanged, and scored non-fallback replies held roughly steady (94% → 93%).",
    traceParent:
      "Handle request · 5.1 s · Fallback handoff · Query: “How much light does a fern need?”",
    spans: [
      {
        name: "Search store docs",
        timing: "4.9 s elapsed",
        status: "Timeout (4.5 s limit)",
        detail:
          "Hit the 4.5 s search timeout; 0.4 s extra elapsed during connection teardown.",
        flagged: true,
      },
      {
        name: "Fallback handoff",
        timing: "0.2 s",
        status: "Handoff",
        detail: "Skipped Draft reply and routed the message to store support.",
      },
    ],
    options: [
      {
        id: "behavior-drift",
        label: "Behavior drift in Draft reply",
        correct: false,
        feedback:
          "Not supported. Snapshot v04-01 did not change, scored ordinary replies stayed roughly steady at 93%, and timed-out requests never reached Draft reply.",
      },
      {
        id: "retrieval-bottleneck",
        label: "Retrieval latency bottleneck (no evidence of drift)",
        correct: true,
        feedback:
          "Best-supported diagnosis. 88% of requests over 4.5 s hit the Search store docs timeout while inputs, docs, and model snapshot matched baseline. Not every anomaly is drift.",
      },
      {
        id: "data-drift-2",
        label: "Data drift in retrieved content",
        correct: false,
        feedback:
          "Not supported. Retrieved document versions stayed unchanged and scored non-fallback replies remained roughly steady at 93%.",
      },
    ],
  },
  {
    id: "model-update",
    tabLabel: "3. Length warnings",
    headline:
      "Quality dropped after a quiet week with unchanged prompts, docs, and topics.",
    metrics: [
      {
        label: "p95 latency",
        baseline: "1.8 s",
        live: "2.1 s",
        denominator: "All measured requests (+0.3 s, within alert threshold)",
        shifted: false,
      },
      {
        label: "Fallback rate",
        baseline: "2%",
        live: "2%",
        denominator: "All requests",
        shifted: false,
      },
      {
        label: "Sampled quality pass rate",
        baseline: "94%",
        live: "72%",
        denominator: "Scored non-fallback replies",
        shifted: true,
      },
    ],
    cohortSummary:
      "Prompt template, 80-word rule, retrieved docs, and topic mix stayed unchanged, and Search store docs stayed fast (0.3 s p95, 0.2% timeouts). An unpinned model alias moved from snapshot v04-01 to v06-15; length_warning flags on scored non-fallback replies rose from 3% to 24% (accounting for 21 of the 22 percentage-point rise in total failures; overall p95 also ticked up from 1.8 s to 2.1 s, within the alert threshold).",
    traceParent:
      "Handle request · 2.0 s · HTTP 200 OK · Query: “When should I repot basil?”",
    spans: [
      {
        name: "Search store docs",
        timing: "0.3 s",
        status: "OK",
        detail: "Retrieved herb-care-2026.pdf (current).",
      },
      {
        name: "Draft reply",
        timing: "1.5 s",
        status: "OK",
        detail:
          "Model snapshot v06-15 (via unpinned alias); generated 142 words.",
        flagged: true,
      },
      {
        name: "Format & check",
        timing: "0.2 s",
        status: "length_warning",
        detail:
          "Exceeded 80-word limit; flagged warning and sent reply without fallback.",
        flagged: true,
      },
    ],
    options: [
      {
        id: "retrieval-slow-3",
        label: "Retrieval latency bottleneck",
        correct: false,
        feedback:
          "Not supported. Aggregate Search store docs p95 stayed at 0.3 s with 0.2% timeouts, and overall fallback rate held at 2%.",
      },
      {
        id: "input-drift-3",
        label: "Input drift in customer topics",
        correct: false,
        feedback:
          "Not supported. The baseline-vs-live summary confirms customer topic mix did not change from baseline.",
      },
      {
        id: "behavior-drift-3",
        label: "Behavior drift in Draft reply",
        correct: true,
        feedback:
          "Best-supported diagnosis. Failures with length_warning account for 21 of the 22 percentage-point quality drop while prompts, docs, and topics stayed unchanged — making the snapshot change from v04-01 to v06-15 the leading hypothesis.",
      },
    ],
  },
];

export function AnomalyInvestigatorLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [traceOpen, setTraceOpen] = useState<Record<string, boolean>>({});
  const [selections, setSelections] = useState<Record<string, string>>({});

  const feedbackId = useId();
  const incident = INCIDENTS[activeIndex];
  const isTraceOpen = Boolean(traceOpen[incident.id]);
  const selectedId = selections[incident.id] ?? null;
  const selectedOption =
    incident.options.find((opt) => opt.id === selectedId) ?? null;

  const solvedCount = INCIDENTS.filter((inc) => {
    const picked = selections[inc.id];
    return inc.options.some((opt) => opt.id === picked && opt.correct);
  }).length;

  return (
    <div className={styles.lab} data-testid="anomaly-lab">
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>BrightLeaf Live Incident Console</p>
        <span className={styles.progressBadge}>
          Anomalies diagnosed: {solvedCount} of {INCIDENTS.length}
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose an incident to investigate"
      >
        {INCIDENTS.map((inc, index) => (
          <button
            key={inc.id}
            type="button"
            className={styles.tabBtn}
            aria-pressed={activeIndex === index}
            onClick={() => setActiveIndex(index)}
          >
            {inc.tabLabel}
          </button>
        ))}
      </div>

      <p className={styles.promptHeading}>{incident.headline}</p>

      <div className={styles.metricsGrid}>
        {incident.metrics.map((metric) => (
          <div
            key={metric.label}
            className={`${styles.metricCard} ${
              metric.shifted ? styles.metricCardAlert : ""
            }`}
          >
            <p className={styles.metricLabel}>{metric.label}</p>
            <p className={styles.metricValue}>
              {metric.baseline} → {metric.live}
            </p>
            <p className={styles.metricSub}>{metric.denominator}</p>
          </div>
        ))}
      </div>

      <div className={styles.cohortBox}>
        <h3>Aggregate trace summary (baseline vs. live)</h3>
        <p>{incident.cohortSummary}</p>
      </div>

      <div className={styles.traceToggleRow}>
        <button
          type="button"
          className={styles.traceBtn}
          aria-expanded={isTraceOpen}
          onClick={() =>
            setTraceOpen((prev) => ({
              ...prev,
              [incident.id]: !prev[incident.id],
            }))
          }
        >
          {isTraceOpen
            ? "Hide sampled request trace"
            : "Inspect sampled request trace"}
        </button>
      </div>

      {isTraceOpen && (
        <div className={styles.tracePanel} data-testid="trace-panel">
          <div className={styles.traceParent}>{incident.traceParent}</div>
          <ol className={styles.spanList}>
            {incident.spans.map((span) => (
              <li
                key={span.name}
                className={`${styles.spanItem} ${
                  span.flagged ? styles.spanItemFlagged : ""
                }`}
              >
                <div className={styles.spanTop}>
                  <span>{span.name}</span>
                  <span>
                    {span.timing} · {span.status}
                  </span>
                </div>
                <p className={styles.spanDetail}>{span.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div>
        <p className={styles.promptHeading} id={`${feedbackId}-prompt`}>
          Which diagnosis is best supported by the metrics and traces?
        </p>
      </div>

      <div
        className={styles.optionList}
        role="group"
        aria-labelledby={`${feedbackId}-prompt`}
        aria-describedby={feedbackId}
      >
        {incident.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={styles.optionBtn}
            aria-pressed={selectedId === opt.id}
            onClick={() =>
              setSelections((prev) => ({ ...prev, [incident.id]: opt.id }))
            }
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div
        id={feedbackId}
        className={styles.feedbackBox}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <p>
          {selectedOption
            ? `${selectedOption.correct ? "✓ " : "↻ "}${selectedOption.feedback}`
            : "Inspect the aggregate summary and sampled trace, then pick the best-supported diagnosis."}
        </p>
      </div>

      <div className={styles.footerRow}>
        <p className={styles.disclosure}>
          Illustrative BrightLeaf metrics and simplified traces for practice —
          not live production telemetry.
        </p>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => {
            setActiveIndex(0);
            setTraceOpen({});
            setSelections({});
          }}
        >
          Reset lab
        </button>
      </div>
    </div>
  );
}
