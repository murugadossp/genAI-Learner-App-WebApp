"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type ActionId = "advance" | "pause" | "rollback";

interface MetricItem {
  label: string;
  value: string;
  rule: string;
  state: "ok" | "wait" | "breach";
}

interface ActionOption {
  id: ActionId;
  label: string;
  hint: string;
  quality: "good" | "weak";
  verdict: string;
  feedback: string;
}

interface DecisionSnapshot {
  id: string;
  tabLabel: string;
  title: string;
  summary: string;
  trafficLabel: string;
  v1Percent: number;
  v2Percent: number;
  metrics: MetricItem[];
  trace: string;
  options: ActionOption[];
}

const SNAPSHOTS: DecisionSnapshot[] = [
  {
    id: "offline",
    tabLabel: "1. Offline replay",
    title: "Snapshot 1: Offline replay (200 of 200 saved messages complete)",
    summary:
      "Both v1 and v2 ran on the same 200 anonymized past customer messages with recorded order-lookup responses. No live customers saw v2.",
    trafficLabel: "Live traffic: 100% v1 · 0% v2 (offline only)",
    v1Percent: 100,
    v2Percent: 0,
    metrics: [
      {
        label: "Return-policy accuracy",
        value: "96% (v1: 95%)",
        rule: "Bar: at least 95% (pass)",
        state: "ok",
      },
      {
        label: "Order-lookup format errors",
        value: "0% (0 / 200)",
        rule: "Bar: 0% (pass)",
        state: "ok",
      },
      {
        label: "Median response time",
        value: "0.9s (v1: 1.4s)",
        rule: "Bar: faster than 1.4s (pass)",
        state: "ok",
      },
    ],
    trace:
      "Sample replay: Customer asked about returning a hardcover after 24 days. v2 returned a valid lookup JSON and cited the 30-day return rule.",
    options: [
      {
        id: "advance",
        label: "Advance to Shadow run",
        hint: "Copy live messages to v2 in the background while v1 still replies.",
        quality: "good",
        verdict: "Right call — advance to Shadow run",
        feedback:
          "All 200 saved cases finished and v2 met every pre-agreed bar. Next, test v2 against real live wording in shadow mode with live write tools disabled.",
      },
      {
        id: "pause",
        label: "Pause & inspect",
        hint: "Hold the release before starting a shadow run.",
        quality: "weak",
        verdict: "Too cautious — gate already passed",
        feedback:
          "The full 200-message replay is complete and every check passed. Pausing here stalls a passing candidate instead of gathering live-traffic signal without showing v2 replies to customers.",
      },
      {
        id: "rollback",
        label: "Halt release (stay on v1)",
        hint: "Abort the v2 release now.",
        quality: "weak",
        verdict: "Not needed — no bar failed",
        feedback:
          "v2 passed every offline bar, and no live customer is seeing v2 yet. Only halt offline if a check misses its bar.",
      },
    ],
  },
  {
    id: "shadow",
    tabLabel: "2. Shadow run",
    title: "Snapshot 2: Shadow run (1,000 of 1,000 live copies complete)",
    summary:
      "Live customer messages were copied to v2 in the background while v1 sent every reply. v2 used simulated lookup responses with live write tools disabled, so policy scores and timings measure the prompt and model steps safely.",
    trafficLabel:
      "Live traffic: 100% v1 · v2 running in shadow (0% user-visible)",
    v1Percent: 100,
    v2Percent: 0,
    metrics: [
      {
        label: "Scored policy accuracy",
        value: "95%",
        rule: "Bar: at least 95% (pass)",
        state: "ok",
      },
      {
        label: "Order-lookup format errors",
        value: "0% (0 / 1,000)",
        rule: "Bar: 0.5% or lower (pass)",
        state: "ok",
      },
      {
        label: "Median response time (simulated tool)",
        value: "1.0s",
        rule: "Bar: 1.4s or faster (pass)",
        state: "ok",
      },
    ],
    trace:
      "Sample shadow trace: Live customer asked about a new seasonal gift receipt. v2 used a simulated lookup response, drafted a valid reply, and logged its proposed action without calling live write tools.",
    options: [
      {
        id: "advance",
        label: "Advance to 5% Canary",
        hint: "Route 5% of live chats to v2 with sticky sessions.",
        quality: "good",
        verdict: "Right call — advance to 5% Canary",
        feedback:
          "The 1,000-message shadow window finished and met all three bars under real traffic. Moving to a 5% canary lets you observe live user reactions with a small blast radius.",
      },
      {
        id: "pause",
        label: "Pause & inspect",
        hint: "Keep running in shadow without opening a canary.",
        quality: "weak",
        verdict: "No gap left in shadow — ready for 5% Canary",
        feedback:
          "All 1,000 shadow copies finished and every check met its bar. Shadow mode cannot measure real customer follow-ups, so a small 5% canary is the next step.",
      },
      {
        id: "rollback",
        label: "Stop mirroring (abort v2)",
        hint: "Turn off shadow copying and drop v2.",
        quality: "weak",
        verdict: "No failure to stop for",
        feedback:
          "If shadow had missed a bar, stopping mirroring would be right (since v1 already serves 100% of users). Here every shadow check passed.",
      },
    ],
  },
  {
    id: "canary-5-early",
    tabLabel: "3. 5% Canary (early)",
    title: "Snapshot 3: 5% Canary — early check (3 of 30 minutes, 12 requests)",
    summary:
      "5% of live sessions are routed to v2 with sticky routing. Only 3 minutes and 12 requests have elapsed out of the pre-agreed 30-minute, 200-request soak window.",
    trafficLabel: "Live traffic: 95% v1 · 5% v2 (canary soaking)",
    v1Percent: 95,
    v2Percent: 5,
    metrics: [
      {
        label: "Soak window progress",
        value: "3 min · 12 reqs",
        rule: "Required to advance: 30 min & 200 reqs (incomplete)",
        state: "wait",
      },
      {
        label: "Order-lookup format errors",
        value: "0% (0 / 12)",
        rule: "Provisional · trigger > 2% over 15 min & 100+ reqs",
        state: "ok",
      },
      {
        label: "Guardrail trips",
        value: "0% (0 / 12)",
        rule: "Provisional · trigger > 1.5% over 15 min & 100+ reqs",
        state: "ok",
      },
      {
        label: "p95 latency",
        value: "1.4s",
        rule: "Provisional · trigger > 2.5s over 15 min & 100+ reqs",
        state: "ok",
      },
    ],
    trace:
      "Sample canary trace: 12 routine tracking questions answered cleanly so far; no damaged-book or return-window edge cases have arrived yet.",
    options: [
      {
        id: "advance",
        label: "Advance to 25% Canary",
        hint: "Widen live exposure to 25% right now.",
        quality: "weak",
        verdict: "Too early — soak window is incomplete",
        feedback:
          "Twelve requests in 3 minutes is too small a sample to trust. Advancing before the 30-minute, 200-request soak finishes risks missing rarer query types.",
      },
      {
        id: "pause",
        label: "Pause & inspect",
        hint: "Hold at 5% until the 30-minute, 200-request soak completes.",
        quality: "good",
        verdict: "Right call — hold at 5% and let the soak finish",
        feedback:
          "No trigger has breached, so there is no reason to roll back, but 12 provisional requests are not enough evidence to widen. Wait for the full soak window.",
      },
      {
        id: "rollback",
        label: "Roll back to v1",
        hint: "Flip the routing switch back to 100% v1.",
        quality: "weak",
        verdict: "Premature rollback — no trigger breached",
        feedback:
          "All observed metrics are clean (0% format errors, 0% guardrail trips, 1.4s p95 latency). Wait for the soak window rather than aborting a clean canary.",
      },
    ],
  },
  {
    id: "canary-5-done",
    tabLabel: "4. 5% Canary (soak done)",
    title:
      "Snapshot 4: 5% Canary — soak complete (30 of 30 minutes, 240 requests)",
    summary:
      "The 30-minute soak window finished with 240 live requests across tracking, returns, and replacements. Both the soak totals and the worst qualifying 15-minute window (125 requests) stayed well inside every rollback limit.",
    trafficLabel: "Live traffic: 95% v1 · 5% v2 (soak complete)",
    v1Percent: 95,
    v2Percent: 5,
    metrics: [
      {
        label: "Soak window progress",
        value: "30 min · 240 reqs",
        rule: "Required to advance: 30 min & 200 reqs (complete)",
        state: "ok",
      },
      {
        label: "Order-lookup format errors",
        value: "0.8% worst 15m (0.4% soak)",
        rule: "Worst 15-min window: 1 / 125 · trigger > 2% (pass)",
        state: "ok",
      },
      {
        label: "Guardrail trips",
        value: "0.8% worst 15m (0.4% soak)",
        rule: "Worst 15-min window: 1 / 125 · trigger > 1.5% (pass)",
        state: "ok",
      },
      {
        label: "p95 latency",
        value: "1.8s worst 15m (1.6s soak)",
        rule: "Worst 15-min window · trigger > 2.5s (pass)",
        state: "ok",
      },
    ],
    trace:
      "Sample canary trace: Return-window and replacement chats resolved cleanly, with negative feedback matching v1's baseline.",
    options: [
      {
        id: "advance",
        label: "Advance to 25% Canary",
        hint: "Widen live exposure from 5% to 25%.",
        quality: "good",
        verdict: "Right call — advance to 25% Canary",
        feedback:
          "The full 30-minute, 240-request soak window finished, and even the worst qualifying 15-minute window stayed well below every rollback trigger. Widening to 25% tests v2 under heavier load while keeping 75% of live traffic on v1.",
      },
      {
        id: "pause",
        label: "Pause & inspect",
        hint: "Keep holding at 5% without widening.",
        quality: "weak",
        verdict: "Gate already satisfied — safe to widen",
        feedback:
          "Both the soak window (30 min, 240 reqs) and every qualifying 15-minute rollback check passed. You have the evidence needed to move to 25%.",
      },
      {
        id: "rollback",
        label: "Roll back to v1",
        hint: "Flip the routing switch back to 100% v1.",
        quality: "weak",
        verdict: "No trigger breached",
        feedback:
          "Even in the worst qualifying 15-minute window, format errors (0.8%), guardrail trips (0.8%), and p95 latency (1.8s) stayed safely inside policy limits.",
      },
    ],
  },
  {
    id: "canary-25-rush",
    tabLabel: "5. 25% Canary (peak rush)",
    title:
      "Snapshot 5: 25% Canary — peak rush (qualifying 15-min window, 600 requests)",
    summary:
      "During the lunch rush, a wave of multi-item damaged-book orders hits v2. Replies still return with zero server crashes and polite wording, but two rollback limits breach over a qualifying 15-minute, 600-request window.",
    trafficLabel: "Live traffic: 75% v1 · 25% v2 (trigger breached)",
    v1Percent: 75,
    v2Percent: 25,
    metrics: [
      {
        label: "Order-lookup format errors",
        value: "6.5% (39 / 600)",
        rule: "Rollback trigger: > 2% (BREACHED)",
        state: "breach",
      },
      {
        label: "Guardrail trips",
        value: "0.5% (3 / 600)",
        rule: "Rollback trigger: > 1.5% (ok)",
        state: "ok",
      },
      {
        label: "p95 latency",
        value: "3.1s",
        rule: "Rollback trigger: > 2.5s (BREACHED)",
        state: "breach",
      },
    ],
    trace:
      "Sample failing trace: v2 sent an invalid item-ID list to the lookup tool on multi-book orders, then replied politely that it could not find the order.",
    options: [
      {
        id: "advance",
        label: "Advance to Full release (100%)",
        hint: "Send all live customers to v2.",
        quality: "weak",
        verdict: "Unsafe — widens a confirmed regression",
        feedback:
          "Two rollback triggers have already breached over a qualifying 15-minute, 600-request window. Moving to 100% would expose all live traffic to the broken lookup pattern.",
      },
      {
        id: "pause",
        label: "Pause & inspect",
        hint: "Leave v2 at 25% while engineers investigate.",
        quality: "weak",
        verdict:
          "Too slow — keeps 25% of live traffic exposed to a confirmed breach",
        feedback:
          "The breach is already confirmed over 600 requests (6.5% format errors and 3.1s p95 latency). Leaving v2 at 25% keeps a quarter of live traffic exposed to failing lookups while you debug.",
      },
      {
        id: "rollback",
        label: "Roll back to v1",
        hint: "Flip the routing switch so new requests return to warm v1 and keep traces.",
        quality: "good",
        verdict: "Right call — rolled back to 100% v1",
        feedback:
          "Flipping the routing switch redirects new requests (overriding sticky sessions) to warm v1 as soon as config propagates. In-flight requests finish and already-sent replies stay in place, while retained traces let you replay and fix the bug offline.",
      },
    ],
  },
];

export function ReleaseGateLab() {
  const [stageIndex, setStageIndex] = useState(0);
  const [choices, setChoices] = useState<Record<string, ActionId>>({});
  const feedbackId = useId();

  const stage = SNAPSHOTS[stageIndex];
  const selectedId = choices[stage.id];
  const selectedOption = stage.options.find((opt) => opt.id === selectedId);

  const solvedCount = SNAPSHOTS.filter((s) => {
    const picked = choices[s.id];
    const opt = s.options.find((o) => o.id === picked);
    return opt?.quality === "good";
  }).length;

  const isRolledBack =
    stage.id === "canary-25-rush" && selectedId === "rollback";
  const displayV1 = isRolledBack ? 100 : stage.v1Percent;
  const displayV2 = isRolledBack ? 0 : stage.v2Percent;
  const displayTrafficLabel = isRolledBack
    ? "Live traffic: 100% v1 (warm) · 0% v2 (rolled back via routing switch)"
    : stage.trafficLabel;

  return (
    <div className={styles.lab}>
      <p className={styles.disclosure}>
        Illustrative simulation: all OrderBot counts, latencies, error rates,
        and rollback triggers below are invented for this fictional bookstore
        example, not measurements from a live system.
      </p>

      <div className={styles.labHeader}>
        <p className={styles.labTitle}>
          OrderBot release controller: <strong>v1 → v2</strong>
        </p>
        <span className={styles.progressBadge}>
          Gates solved: {solvedCount} of {SNAPSHOTS.length}
        </span>
      </div>

      <div className={styles.trafficBanner}>
        <div className={styles.trafficRow}>
          <span>{displayTrafficLabel}</span>
          <span>
            v1: {displayV1}% · v2: {displayV2}%
          </span>
        </div>
        <div className={styles.trafficBar} aria-hidden="true">
          <div className={styles.v1Share} style={{ width: `${displayV1}%` }} />
          <div className={styles.v2Share} style={{ width: `${displayV2}%` }} />
        </div>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Release decision snapshots"
      >
        {SNAPSHOTS.map((s, idx) => {
          const picked = choices[s.id];
          const solved =
            s.options.find((o) => o.id === picked)?.quality === "good";
          return (
            <button
              key={s.id}
              type="button"
              className={styles.tabBtn}
              aria-pressed={idx === stageIndex}
              onClick={() => setStageIndex(idx)}
            >
              {s.tabLabel}
              {solved ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.stagePanel}>
        <h3 className={styles.stageTitle}>{stage.title}</h3>
        <p className={styles.stageSummary}>{stage.summary}</p>

        <div className={styles.metricsGrid}>
          {stage.metrics.map((m) => (
            <div
              key={m.label}
              className={styles.metricCard}
              data-state={m.state}
            >
              <span className={styles.metricLabel}>{m.label}</span>
              <span className={styles.metricValue}>{m.value}</span>
              <span className={styles.metricRule}>{m.rule}</span>
            </div>
          ))}
        </div>

        <div className={styles.traceBox}>
          <p className={styles.traceTitle}>Sample request trace</p>
          <p>{stage.trace}</p>
        </div>

        <div
          className={styles.actionList}
          role="group"
          aria-label={`Decision for ${stage.tabLabel}`}
          aria-describedby={feedbackId}
        >
          {stage.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={styles.actionBtn}
              aria-pressed={selectedId === opt.id}
              onClick={() =>
                setChoices((prev) => ({ ...prev, [stage.id]: opt.id }))
              }
            >
              <span className={styles.actionBtnTitle}>{opt.label}</span>
              <span className={styles.actionBtnHint}>{opt.hint}</span>
            </button>
          ))}
        </div>

        <div
          id={feedbackId}
          aria-live="polite"
          aria-atomic="true"
          className={styles.feedbackBox}
          data-quality={selectedOption?.quality ?? "neutral"}
        >
          {selectedOption ? (
            <>
              <p className={styles.feedbackLabel}>{selectedOption.verdict}</p>
              <p className={styles.feedbackBody}>{selectedOption.feedback}</p>
            </>
          ) : (
            <p className={styles.feedbackBody}>
              Choose an action above to see how OrderBot&apos;s release policy
              responds at this snapshot.
            </p>
          )}
        </div>
      </div>

      <div className={styles.logCard}>
        <div className={styles.logHeader}>
          <h3>Release decision log</h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setChoices({});
              setStageIndex(0);
            }}
          >
            Reset release
          </button>
        </div>
        <ul className={styles.logList}>
          {SNAPSHOTS.map((s) => {
            const picked = choices[s.id];
            const opt = s.options.find((o) => o.id === picked);
            const status = !opt
              ? "Pending"
              : opt.quality === "good"
                ? `Solved: ${opt.label}`
                : `Needs rethink: ${opt.label}`;
            return (
              <li key={s.id} className={styles.logItem}>
                <span>{s.tabLabel}</span>
                <span className={styles.statusTag}>{status}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
