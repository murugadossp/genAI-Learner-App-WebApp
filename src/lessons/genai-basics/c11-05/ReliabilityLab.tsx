"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

type ScenarioId = "rate-limit" | "hung-primary" | "overload" | "spend-cap";
type TimeoutMode = "none" | "bounded";
type RetryMode = "unlimited" | "bounded";
type FallbackMode = "error-only" | "model-only" | "full-ladder";

interface TraceStep {
  time: string;
  detail: string;
}

interface SimulationResult {
  statusLabel: string;
  tone: "ok" | "warn" | "fail";
  summary: string;
  steps: TraceStep[];
  patronView: string;
}

const SCENARIOS: {
  id: ScenarioId;
  label: string;
  description: string;
}[] = [
  {
    id: "rate-limit",
    label: "1. Brief 429 burst",
    description:
      "Primary model returns HTTP 429 with Retry-After: 1 (1 second) in 0.2s. Under paced traffic the burst clears after 1.2s and a retry replies in 0.8s; unpaced immediate retries from many patrons extend the burst.",
  },
  {
    id: "hung-primary",
    label: "2. Hung primary model",
    description:
      "Every call to the primary model stalls and never replies. A backup fallback model on a secondary provider is healthy and replies in 1.5s.",
  },
  {
    id: "overload",
    label: "3. Primary overloaded (503/529)",
    description:
      "Primary model rejects every attempt with HTTP 503/529 in 0.3s throughout the request. A backup fallback model on a secondary provider replies in 1.5s.",
  },
  {
    id: "spend-cap",
    label: "4. Shared spend cap (429)",
    description:
      "Primary returns HTTP 429 with insufficient_quota (monthly spend cap reached) in 0.2s. Both the primary and fallback models share that same capped account; the live library catalog is online.",
  },
];

function simulate(
  scenario: ScenarioId,
  timeout: TimeoutMode,
  retry: RetryMode,
  fallback: FallbackMode,
): SimulationResult {
  if (scenario === "rate-limit") {
    if (retry === "unlimited") {
      const finalStep: TraceStep =
        timeout === "bounded"
          ? {
              time: "10.0s",
              detail:
                "Unpaced retries keep extending the burst until the 10.0s total wait budget expires → request fails with an error screen.",
            }
          : {
              time: "1.0s+",
              detail:
                "No overall deadline set → display stops after 5 rapid attempts while unpaced retries keep hammering the extended burst.",
            };
      return {
        statusLabel: "Retry storm",
        tone: "fail",
        summary:
          timeout === "bounded"
            ? "Immediate retries amplify the burst so it never clears in time; the 10.0s wait budget expires after rapid failed attempts."
            : "Immediate retries amplify the burst before it can clear; with no deadline, the trace stops after 5 rapid attempts while the request stays stuck.",
        steps: [
          {
            time: "0.2s",
            detail: "Attempt 1 → Primary AI returns HTTP 429 (Retry-After: 1).",
          },
          {
            time: "0.4s",
            detail:
              "Immediate retry 1 → HTTP 429 again (burst has not cleared).",
          },
          {
            time: "0.6s",
            detail:
              "Immediate retry 2 → HTTP 429 again; other patrons also hammer the API.",
          },
          {
            time: "0.8s",
            detail: "Immediate retry 3 → HTTP 429 again (burst extended).",
          },
          {
            time: "1.0s",
            detail: "Immediate retry 4 → HTTP 429 again.",
          },
          finalStep,
        ],
        patronView:
          timeout === "bounded"
            ? "Patron waits the full 10 seconds and lands on an error screen while unpaced retries worsen the burst."
            : "Patron sees a stuck spinner while unpaced retries worsen the rate-limit burst for everyone.",
      };
    }

    const budgetNote =
      timeout === "bounded"
        ? "1.3s wait + 3.0s attempt timeout (4.3s) fits inside the 9.8s remaining budget."
        : "No overall deadline set; waits for Retry-After plus jitter.";

    return {
      statusLabel: "Patron helped",
      tone: "ok",
      summary:
        "Bounded retry respects Retry-After: 1 plus jitter, clears the 1.2s burst, and succeeds on the primary model at 2.3s.",
      steps: [
        {
          time: "0.2s",
          detail: "Attempt 1 → Primary AI returns HTTP 429 (Retry-After: 1).",
        },
        {
          time: "1.5s",
          detail: `Wait 1.0s (Retry-After: 1) + 0.3s sample jitter. ${budgetNote}`,
        },
        {
          time: "2.3s",
          detail:
            "Retry 1 → Primary AI replies in 0.8s with full annotated book recommendations.",
        },
      ],
      patronView:
        "Patron gets the full annotated mystery list for Main Branch after a brief 2.3s wait.",
    };
  }

  if (scenario === "hung-primary") {
    if (timeout === "none") {
      return {
        statusLabel: "Stuck / Hung",
        tone: "fail",
        summary:
          "With no timeout, Attempt 1 hangs indefinitely. Neither retries nor fallbacks can ever run.",
        steps: [
          {
            time: "0.0s",
            detail:
              "Attempt 1 → Request sent to Primary AI with no timeout cap.",
          },
          {
            time: "30.0s+",
            detail:
              "Still waiting… connection remains tied up; retry and fallback paths never trigger.",
          },
        ],
        patronView:
          "Patron stares at a frozen spinner and gives up while app connections pile up.",
      };
    }

    if (retry === "unlimited") {
      return {
        statusLabel: "Budget exhausted",
        tone: "fail",
        summary:
          "Unlimited retries spend the entire 10.0s wait budget timing out on the hung primary model before any fallback can start.",
        steps: [
          {
            time: "3.0s",
            detail: "Attempt 1 → Hit 3.0s per-attempt timeout.",
          },
          {
            time: "6.0s",
            detail: "Immediate retry 1 → Hit 3.0s per-attempt timeout.",
          },
          {
            time: "9.0s",
            detail:
              "Immediate retry 2 → Hit 3.0s per-attempt timeout (only 1.0s left).",
          },
          {
            time: "10.0s",
            detail:
              "10.0s total wait budget exhausted while retrying the hung primary model.",
          },
        ],
        patronView:
          "Patron waits a full 10 seconds and ends on an error message because retries consumed the recovery budget.",
      };
    }

    const baseSteps: TraceStep[] = [
      {
        time: "3.0s",
        detail: "Attempt 1 → Hit 3.0s per-attempt timeout on Primary AI.",
      },
      {
        time: "4.3s",
        detail:
          "Wait 1.0s backoff + 0.3s sample jitter (1.3s + 3.0s attempt fits in 7.0s left).",
      },
      {
        time: "7.3s",
        detail:
          "Retry 1 → Hit 3.0s per-attempt timeout (2.7s left in the 10.0s budget).",
      },
      {
        time: "7.3s",
        detail:
          "Skip Retry 2 → 2.6s wait + 3.0s attempt (5.6s) exceeds the 2.7s remaining budget.",
      },
    ];

    if (fallback === "error-only") {
      return {
        statusLabel: "Dead end",
        tone: "fail",
        summary:
          "Timeouts and budget checks stop retries cleanly at 7.3s, but with no fallback configured the patron hits an error screen.",
        steps: [
          ...baseSteps,
          {
            time: "7.3s",
            detail: "No fallback configured → return error screen.",
          },
        ],
        patronView:
          "Patron sees a failed-request error after 7.3s and has to retype their search elsewhere.",
      };
    }

    return {
      statusLabel: "Degraded but helped",
      tone: "warn",
      summary:
        "Budget check skips Retry 2 at 7.3s and routes to the fallback model (capped at the remaining 2.7s), helping the patron at 8.8s.",
      steps: [
        ...baseSteps,
        {
          time: "8.8s",
          detail:
            "Fallback model (secondary provider, capped at 2.7s) replies in 1.5s with a simpler available-books list.",
        },
      ],
      patronView:
        "Patron receives a shorter, plain book list grounded in Main Branch availability within the 10s wait budget.",
    };
  }

  if (scenario === "overload") {
    if (retry === "unlimited") {
      const finalStep: TraceStep =
        timeout === "bounded"
          ? {
              time: "10.0s",
              detail:
                "10.0s total wait budget exhausted while hammering the overloaded primary model → error screen, never hands off to a fallback.",
            }
          : {
              time: "1.5s+",
              detail:
                "No overall deadline set → display stops after 5 rapid attempts while the request stays stalled without handing off.",
            };
      return {
        statusLabel: "Retry storm",
        tone: "fail",
        summary:
          timeout === "bounded"
            ? "Immediate unlimited retries keep hammering the overloaded model until the 10.0s wait budget expires, never handing off."
            : "Immediate unlimited retries keep hammering the overloaded model without backing off or handing off to a fallback.",
        steps: [
          {
            time: "0.3s",
            detail: "Attempt 1 → Primary AI returns HTTP 503/529 (overloaded).",
          },
          {
            time: "0.6s",
            detail: "Immediate retry 1 → HTTP 503/529.",
          },
          {
            time: "0.9s",
            detail: "Immediate retry 2 → HTTP 503/529.",
          },
          {
            time: "1.2s",
            detail: "Immediate retry 3 → HTTP 503/529.",
          },
          {
            time: "1.5s",
            detail: "Immediate retry 4 → HTTP 503/529.",
          },
          finalStep,
        ],
        patronView:
          timeout === "bounded"
            ? "Patron waits 10 seconds and lands on an error screen while constant retries amplify the overload."
            : "Patron never receives results while constant retries amplify the provider's overload.",
      };
    }

    const retrySteps: TraceStep[] = [
      {
        time: "0.3s",
        detail: "Attempt 1 → Primary AI returns HTTP 503/529 (overloaded).",
      },
      {
        time: "1.6s",
        detail: "Wait 1.0s backoff + 0.3s sample jitter → Retry 1.",
      },
      {
        time: "1.9s",
        detail: "Retry 1 → Primary AI returns HTTP 503/529.",
      },
      {
        time: "4.5s",
        detail: "Wait 2.0s backoff + 0.6s sample jitter → Retry 2.",
      },
      {
        time: "4.8s",
        detail:
          "Retry 2 → Primary AI returns HTTP 503/529. Cap of 2 retries reached.",
      },
    ];

    if (fallback === "error-only") {
      return {
        statusLabel: "Dead end",
        tone: "fail",
        summary:
          "Bounded retries stop cleanly after 2 retries (3 total calls, 4.8s), but with no fallback configured the patron hits an error screen.",
        steps: [
          ...retrySteps,
          {
            time: "4.8s",
            detail: "No fallback configured → return error screen.",
          },
        ],
        patronView:
          "Patron gets a dead-end error screen after 4.8s even though a backup model was healthy.",
      };
    }

    return {
      statusLabel: "Degraded but helped",
      tone: "warn",
      summary:
        "After 2 bounded retries (3 total calls, 4.8s), the app steps down to the fallback model on a secondary provider and replies at 6.3s.",
      steps: [
        ...retrySteps,
        {
          time: "6.3s",
          detail:
            "Fallback model (secondary provider) replies in 1.5s with a simpler available-books list.",
        },
      ],
      patronView:
        "Patron gets a simpler but accurate Main Branch book list in 6.3s without noticing the primary overload.",
    };
  }

  // scenario === "spend-cap"
  if (retry === "unlimited") {
    const finalStep: TraceStep =
      timeout === "bounded"
        ? {
            time: "10.0s",
            detail:
              "10.0s total wait budget exhausted repeating a billing-blocked call → error screen, never hands off.",
          }
        : {
            time: "1.0s+",
            detail:
              "No overall deadline set → display stops after 5 rapid attempts while the request stays stuck retrying a permanent block.",
          };
    return {
      statusLabel: "Retry storm",
      tone: "fail",
      summary:
        timeout === "bounded"
          ? "Ignoring the billing error repeats a blocked call until the 10.0s wait budget expires without handing off."
          : "Ignoring the billing error code repeats a blocked request that cannot succeed until the spend cap resets.",
      steps: [
        {
          time: "0.2s",
          detail:
            "Attempt 1 → HTTP 429 (insufficient_quota: monthly spend cap reached).",
        },
        {
          time: "0.4s",
          detail: "Immediate retry 1 → HTTP 429 (still blocked).",
        },
        {
          time: "0.6s",
          detail: "Immediate retry 2 → HTTP 429 (still blocked).",
        },
        {
          time: "0.8s",
          detail: "Immediate retry 3 → HTTP 429 (still blocked).",
        },
        {
          time: "1.0s",
          detail: "Immediate retry 4 → HTTP 429 (still blocked).",
        },
        finalStep,
      ],
      patronView:
        timeout === "bounded"
          ? "Patron waits 10 seconds and lands on an error screen while the app wastes resources repeating a blocked call."
          : "Patron is stuck waiting while the app wastes resources repeating a billing-blocked call.",
    };
  }

  if (fallback === "error-only") {
    return {
      statusLabel: "Dead end",
      tone: "fail",
      summary:
        "The app recognizes the non-retryable spend cap and skips retries at 0.2s, but has no fallback path to help the patron.",
      steps: [
        {
          time: "0.2s",
          detail:
            "Attempt 1 → HTTP 429 (insufficient_quota). Marked non-retryable for this request; retries skipped.",
        },
        {
          time: "0.2s",
          detail: "No fallback configured → return error screen.",
        },
      ],
      patronView:
        "Patron fails fast (0.2s) instead of waiting, but still lands on a dead-end error screen.",
    };
  }

  if (fallback === "model-only") {
    return {
      statusLabel: "Dead end",
      tone: "fail",
      summary:
        "Retries are skipped at 0.2s and the same-account fallback model is also skipped as blocked (0.3s), leaving no recovery path.",
      steps: [
        {
          time: "0.2s",
          detail:
            "Attempt 1 → HTTP 429 (insufficient_quota). Non-retryable; retries skipped immediately.",
        },
        {
          time: "0.3s",
          detail:
            "Same-account fallback model skipped (shares the capped billing account).",
        },
        {
          time: "0.3s",
          detail: "No non-AI fallback configured → return error screen.",
        },
      ],
      patronView:
        "Patron fails fast (0.3s) onto an error screen because both AI models depended on the same capped billing account.",
    };
  }

  return {
    statusLabel: "Degraded but helped",
    tone: "warn",
    summary:
      "The app skips retries on the spend-cap block, bypasses the same-account fallback model, and opens the non-AI live catalog search at 0.5s.",
    steps: [
      {
        time: "0.2s",
        detail:
          "Attempt 1 → HTTP 429 (insufficient_quota). Non-retryable; retries skipped immediately.",
      },
      {
        time: "0.3s",
        detail:
          "Same-account fallback model skipped (shares the capped billing account).",
      },
      {
        time: "0.5s",
        detail:
          "Non-AI fallback → opens live catalog keyword search with patron's query editable and Main Branch filter pre-applied.",
      },
    ],
    patronView:
      "Patron opens the live catalog search in 0.5s with their original sentence in an editable keyword box and the Main Branch availability filter pre-applied—no AI needed.",
  };
}

export function ReliabilityLab() {
  const [scenario, setScenario] = useState<ScenarioId>("rate-limit");
  const [timeout, setTimeoutMode] = useState<TimeoutMode>("none");
  const [retry, setRetryMode] = useState<RetryMode>("unlimited");
  const [fallback, setFallbackMode] = useState<FallbackMode>("error-only");

  const activeScenario =
    SCENARIOS.find((item) => item.id === scenario) ?? SCENARIOS[0];
  const result = simulate(scenario, timeout, retry, fallback);

  function reset() {
    setScenario("rate-limit");
    setTimeoutMode("none");
    setRetryMode("unlimited");
    setFallbackMode("error-only");
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>
          Library assistant query: &ldquo;Mystery novels set in snowy towns
          available at Main Branch&rdquo;
        </p>
        <button type="button" className={styles.resetBtn} onClick={reset}>
          Reset defaults
        </button>
      </div>

      <div className={styles.controlGroup}>
        <p className={styles.groupLabel}>1. Choose an incident</p>
        <div
          className={styles.buttonRow}
          role="group"
          aria-label="Incident scenario"
        >
          {SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.choiceBtn}
              aria-pressed={scenario === item.id}
              onClick={() => setScenario(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className={styles.scenarioCard}>
          <p>{activeScenario.description}</p>
        </div>
      </div>

      <div className={styles.policyGrid}>
        <div className={styles.controlGroup}>
          <p className={styles.groupLabel}>2. Timeout &amp; wait budget</p>
          <div
            className={styles.buttonRow}
            role="group"
            aria-label="Timeout policy"
          >
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={timeout === "none"}
              onClick={() => setTimeoutMode("none")}
            >
              None (wait forever)
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={timeout === "bounded"}
              onClick={() => setTimeoutMode("bounded")}
            >
              Bounded (3s / attempt, 10s budget)
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <p className={styles.groupLabel}>3. Retry rule</p>
          <div
            className={styles.buttonRow}
            role="group"
            aria-label="Retry rule"
          >
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={retry === "unlimited"}
              onClick={() => setRetryMode("unlimited")}
            >
              Immediate unlimited
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={retry === "bounded"}
              onClick={() => setRetryMode("bounded")}
            >
              Bounded + backoff &amp; jitter (max 2, transient only)
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <p className={styles.groupLabel}>4. Fallback path</p>
          <div
            className={styles.buttonRow}
            role="group"
            aria-label="Fallback path"
          >
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={fallback === "error-only"}
              onClick={() => setFallbackMode("error-only")}
            >
              Error screen only
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={fallback === "model-only"}
              onClick={() => setFallbackMode("model-only")}
            >
              Fallback model only
            </button>
            <button
              type="button"
              className={styles.choiceBtn}
              aria-pressed={fallback === "full-ladder"}
              onClick={() => setFallbackMode("full-ladder")}
            >
              Fallback model → Non-AI catalog search
            </button>
          </div>
        </div>
      </div>

      <div
        className={styles.traceCard}
        data-outcome={result.tone}
        aria-live="polite"
      >
        <div className={styles.traceHeader}>
          <h3>Simulated request trace</h3>
          <span className={styles.outcomeBadge}>{result.statusLabel}</span>
        </div>
        <p className={styles.outcomeSummary}>{result.summary}</p>
        <ol className={styles.traceList}>
          {result.steps.map((step, index) => (
            <li
              key={`${scenario}-${timeout}-${retry}-${fallback}-${index}`}
              className={styles.traceStep}
            >
              <span className={styles.timeChip}>{step.time}</span>
              <p className={styles.stepDetail}>{step.detail}</p>
            </li>
          ))}
        </ol>
        <div className={styles.patronResult}>
          <p>
            <strong>What the patron sees:</strong> {result.patronView}
          </p>
        </div>
      </div>

      <p className={styles.disclosure}>
        Illustrative simulation only: timings (3s per-attempt timeout, 10s
        patron budget, +0.3s/+0.6s sample jitter) and error codes are simplified
        teaching rules, not a live AI provider or production benchmark.
      </p>
    </div>
  );
}
