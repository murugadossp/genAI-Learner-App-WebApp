"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import styles from "./lesson.module.css";

interface HoldoutCase {
  id: string;
  label: string;
  ticket: string;
  expected: string;
}

interface CaseOutcome {
  caseId: string;
  pass: boolean;
  actual: string;
  reason: string;
}

interface Candidate {
  id: string;
  name: string;
  method: string;
  weightMemoryGb: number;
  medianLatencyMs: number;
  generalScore: string;
  generalDelta: string;
  meetsBudget: boolean;
  passesGate: boolean;
  verdictTitle: string;
  verdictBody: string;
  outcomes: CaseOutcome[];
}

const HOLDOUT_CASES: HoldoutCase[] = [
  {
    id: "common-refund",
    label: "Case 1 · Common refund",
    ticket: "Order #4821 mug handle cracked in transit, please refund.",
    expected:
      '{"category": "refund", "order_id": "4821", "needs_human": false}',
  },
  {
    id: "strict-json",
    label: "Case 2 · Strict JSON format",
    ticket: "Order #7710 says delivered, but the box arrived empty.",
    expected:
      '{"category": "shipping", "order_id": "7710", "needs_human": false}',
  },
  {
    id: "duplicate-charge",
    label: "Case 3 · Edge-case rule (duplicate charge)",
    ticket:
      "I was charged twice for order #9034—please refund the extra charge.",
    expected:
      '{"category": "billing", "order_id": "9034", "needs_human": true}',
  },
  {
    id: "renewal-no-order",
    label: "Case 4 · Renewal & missing order number",
    ticket:
      "My annual plan renewed after I cancelled, and I have no order number.",
    expected: '{"category": "billing", "order_id": null, "needs_human": true}',
  },
];

const CANDIDATES: Candidate[] = [
  {
    id: "baseline-16",
    name: "Baseline (16-bit)",
    method: "Uncompressed 7B baseline",
    weightMemoryGb: 14,
    medianLatencyMs: 420,
    generalScore: "86.0%",
    generalDelta: "Baseline",
    meetsBudget: false,
    passesGate: false,
    verdictTitle: "Over budget — passes task checks, fails resource limits",
    verdictBody:
      "Passes all 4 holdout tickets, but exceeds both the 8 GB ideal weight-storage limit and the 250 ms median latency target.",
    outcomes: [
      {
        caseId: "common-refund",
        pass: true,
        actual:
          '{"category": "refund", "order_id": "4821", "needs_human": false}',
        reason:
          "Valid JSON; ordinary transit damage maps to refund with needs_human false.",
      },
      {
        caseId: "strict-json",
        pass: true,
        actual:
          '{"category": "shipping", "order_id": "7710", "needs_human": false}',
        reason:
          "Valid strict JSON with no extra text; empty box maps to shipping.",
      },
      {
        caseId: "duplicate-charge",
        pass: true,
        actual:
          '{"category": "billing", "order_id": "9034", "needs_human": true}',
        reason:
          "Applies billing precedence and sets needs_human true for duplicate charge.",
      },
      {
        caseId: "renewal-no-order",
        pass: true,
        actual:
          '{"category": "billing", "order_id": null, "needs_human": true}',
        reason:
          "Maps renewal to billing, sets order_id to null, and escalates to a human.",
      },
    ],
  },
  {
    id: "quant-8",
    name: "Quantised (8-bit)",
    method: "Weight quantisation (8-bit)",
    weightMemoryGb: 7,
    medianLatencyMs: 240,
    generalScore: "85.8%",
    generalDelta: "-0.2 pts vs baseline",
    meetsBudget: true,
    passesGate: true,
    verdictTitle: "Passes toy gate — safe candidate for this exercise",
    verdictBody:
      "Meets both weight-storage and latency limits (7 GB <= 8 GB, 240 ms <= 250 ms) and passes all 4 holdout tickets under the same test conditions.",
    outcomes: [
      {
        caseId: "common-refund",
        pass: true,
        actual:
          '{"category": "refund", "order_id": "4821", "needs_human": false}',
        reason: "Valid JSON and all three parsed fields match the policy.",
      },
      {
        caseId: "strict-json",
        pass: true,
        actual:
          '{"category": "shipping", "order_id": "7710", "needs_human": false}',
        reason: "Strict JSON parses cleanly with no wrapping prose or fence.",
      },
      {
        caseId: "duplicate-charge",
        pass: true,
        actual:
          '{"category": "billing", "order_id": "9034", "needs_human": true}',
        reason: "Preserves billing precedence and duplicate-charge escalation.",
      },
      {
        caseId: "renewal-no-order",
        pass: true,
        actual:
          '{"category": "billing", "order_id": null, "needs_human": true}',
        reason: "Handles renewal phrasing and missing order number correctly.",
      },
    ],
  },
  {
    id: "quant-4",
    name: "Quantised (4-bit)",
    method: "Weight quantisation (4-bit)",
    weightMemoryGb: 3.5,
    medianLatencyMs: 150,
    generalScore: "85.3%",
    generalDelta: "-0.7 pts vs baseline",
    meetsBudget: true,
    passesGate: false,
    verdictTitle:
      "Hold — fails 2 of 4 holdout tickets despite < 1 pt general drop",
    verdictBody:
      "Meets the weight-storage and latency limits and drops only 0.7 percentage points on the general benchmark, but breaks strict JSON parsing on Case 2 and misses duplicate-charge escalation on Case 3.",
    outcomes: [
      {
        caseId: "common-refund",
        pass: true,
        actual:
          '{"category": "refund", "order_id": "4821", "needs_human": false}',
        reason: "Passes the straightforward refund case cleanly.",
      },
      {
        caseId: "strict-json",
        pass: false,
        actual:
          'Here is the JSON:\n```json\n{"category": "shipping", "order_id": "7710", "needs_human": false}\n```',
        reason:
          "Fails format check: wraps the object in prose and a Markdown code fence, breaking a strict JSON parser.",
      },
      {
        caseId: "duplicate-charge",
        pass: false,
        actual:
          '{"category": "billing", "order_id": "9034", "needs_human": false}',
        reason:
          "Fails escalation rule: sets needs_human to false even though the customer reported a duplicate charge.",
      },
      {
        caseId: "renewal-no-order",
        pass: true,
        actual:
          '{"category": "billing", "order_id": null, "needs_human": true}',
        reason: "Parses cleanly and escalates the missing order number.",
      },
    ],
  },
  {
    id: "distilled",
    name: "Distilled student",
    method: "Smaller student trained from teacher",
    weightMemoryGb: 3.0,
    medianLatencyMs: 120,
    generalScore: "84.9%",
    generalDelta: "-1.1 pts vs baseline",
    meetsBudget: true,
    passesGate: false,
    verdictTitle: "Hold — fails Case 4 on the holdout suite",
    verdictBody:
      "Meets the weight-storage and latency limits and passes Cases 1–3, but misclassifies the renewal ticket in Case 4 and skips escalation.",
    outcomes: [
      {
        caseId: "common-refund",
        pass: true,
        actual:
          '{"category": "refund", "order_id": "4821", "needs_human": false}',
        reason: "Matches expected category, order ID, and escalation flag.",
      },
      {
        caseId: "strict-json",
        pass: true,
        actual:
          '{"category": "shipping", "order_id": "7710", "needs_human": false}',
        reason: "Outputs strict JSON with valid fields and types.",
      },
      {
        caseId: "duplicate-charge",
        pass: true,
        actual:
          '{"category": "billing", "order_id": "9034", "needs_human": true}',
        reason:
          "Applies billing precedence and escalates the duplicate charge.",
      },
      {
        caseId: "renewal-no-order",
        pass: false,
        actual:
          '{"category": "refund", "order_id": null, "needs_human": false}',
        reason:
          "Fails category and escalation rules: classifies the renewal as refund instead of billing, and sets needs_human to false despite no order number.",
      },
    ],
  },
];

export function CompressionLab() {
  const [selectedId, setSelectedId] = useState<string>(CANDIDATES[0].id);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const verdictRef = useRef<HTMLParagraphElement>(null);

  const candidate =
    CANDIDATES.find((c) => c.id === selectedId) ?? CANDIDATES[0];
  const passCount = candidate.outcomes.filter((o) => o.pass).length;

  function selectCandidate(next: Candidate) {
    setSelectedId(next.id);
    if (revealed) {
      const nextPass = next.outcomes.filter((o) => o.pass).length;
      setStatusMessage(
        `Selected ${next.name}. Holdout suite: ${nextPass} of 4 passed. ${next.verdictTitle}.`,
      );
    } else {
      setStatusMessage(
        `Selected ${next.name}. ${next.weightMemoryGb} GB ideal weight storage, ${next.medianLatencyMs} ms median latency, ${next.generalScore} general benchmark.`,
      );
    }
  }

  function handleReveal() {
    flushSync(() => {
      setRevealed(true);
      setStatusMessage(
        `Re-evaluation complete for ${candidate.name}: ${passCount} of 4 holdout tickets passed. ${candidate.verdictTitle}.`,
      );
    });
    verdictRef.current?.focus();
  }

  function handleReset() {
    setSelectedId(CANDIDATES[0].id);
    setRevealed(false);
    setStatusMessage(
      "Lab reset to Baseline (16-bit) with holdout re-evaluation hidden.",
    );
  }

  return (
    <div className={styles.lab} data-testid="compression-lab">
      <p className={styles.labNote}>
        <strong>Illustrative simulation:</strong> weight-storage estimates,
        median reply latencies, general benchmark scores, and ticket outputs
        below are invented for this exercise, not measurements from a live
        model. All four tickets are held out from training and tuning, and all
        candidates are compared under the same test conditions (toy gate: weight
        storage ≤ 8 GB, median latency ≤ 250 ms, and 4/4 holdout passes).
      </p>

      <div
        className={styles.candidateTabs}
        role="group"
        aria-label="Choose a model candidate"
      >
        {CANDIDATES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={styles.candidateTab}
            aria-pressed={c.id === candidate.id}
            onClick={() => selectCandidate(c)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryHeader}>
          <h3>{candidate.name}</h3>
          <span className={styles.methodTag}>{candidate.method}</span>
        </div>

        <div className={styles.metricsGrid}>
          <div className={styles.metricTile}>
            <span className={styles.metricLabel}>Ideal weight storage</span>
            <span className={styles.metricValue}>
              ~{candidate.weightMemoryGb} GB
            </span>
            <span className={styles.metricStatus}>
              {candidate.weightMemoryGb <= 8
                ? "Within 8 GB budget"
                : "Exceeds 8 GB budget"}
            </span>
          </div>

          <div className={styles.metricTile}>
            <span className={styles.metricLabel}>Median reply latency</span>
            <span className={styles.metricValue}>
              {candidate.medianLatencyMs} ms
            </span>
            <span className={styles.metricStatus}>
              {candidate.medianLatencyMs <= 250
                ? "Within 250 ms budget"
                : "Exceeds 250 ms budget"}
            </span>
          </div>

          <div className={styles.metricTile}>
            <span className={styles.metricLabel}>General benchmark</span>
            <span className={styles.metricValue}>{candidate.generalScore}</span>
            <span className={styles.metricStatus}>
              {candidate.generalDelta}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.actionsRow}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={handleReveal}
          disabled={revealed}
        >
          {revealed ? "Holdout re-evaluation shown" : "Run task re-evaluation"}
        </button>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset lab
        </button>
      </div>

      {revealed && (
        <div className={styles.evalPanel} data-testid="reeval-results">
          <div
            className={`${styles.verdictBox} ${
              candidate.passesGate ? styles.verdictPass : styles.verdictHold
            }`}
          >
            <p
              ref={verdictRef}
              tabIndex={-1}
              className={styles.verdictTitle}
              data-testid="verdict-heading"
            >
              {candidate.verdictTitle} ({passCount}/4 holdout passes)
            </p>
            <p className={styles.verdictBody}>{candidate.verdictBody}</p>
          </div>

          <div className={styles.caseList}>
            {HOLDOUT_CASES.map((hc) => {
              const outcome = candidate.outcomes.find(
                (o) => o.caseId === hc.id,
              )!;
              return (
                <div key={hc.id} className={styles.caseCard}>
                  <div className={styles.caseTop}>
                    <span className={styles.caseName}>{hc.label}</span>
                    <span
                      className={
                        outcome.pass ? styles.badgePass : styles.badgeFail
                      }
                    >
                      {outcome.pass ? "Pass" : "Fail"}
                    </span>
                  </div>
                  <p className={styles.ticketText}>
                    <strong>Ticket:</strong> &ldquo;{hc.ticket}&rdquo;
                  </p>
                  <div className={styles.outputGrid}>
                    <div className={styles.outputBlock}>
                      <span className={styles.outputLabel}>Expected reply</span>
                      <pre className={styles.codeSnippet}>{hc.expected}</pre>
                    </div>
                    <div className={styles.outputBlock}>
                      <span className={styles.outputLabel}>
                        Candidate reply
                      </span>
                      <pre className={styles.codeSnippet}>{outcome.actual}</pre>
                    </div>
                  </div>
                  <p className={styles.caseReason}>{outcome.reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={styles.srStatus}
      >
        {statusMessage}
      </div>
    </div>
  );
}
