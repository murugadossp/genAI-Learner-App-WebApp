"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type LeverId = "prompt-cache" | "semantic-cache" | "offline-batch" | "routing";

type LeverMeta = {
  id: LeverId;
  label: string;
  shortDesc: string;
};

type OptionOutcome = {
  safe: boolean;
  verdict: string;
  explanation: string;
  costImpact: string;
  waitImpact: string;
  safetyImpact: string;
};

type Scenario = {
  id: string;
  tabLabel: string;
  title: string;
  goal: string;
  constraints: string[];
  correct: LeverId;
  outcomes: Record<LeverId, OptionOutcome>;
};

const LEVERS: LeverMeta[] = [
  {
    id: "prompt-cache",
    label: "Prompt caching",
    shortDesc: "Reuse computation on an exact, unchanged prefix placed first.",
  },
  {
    id: "semantic-cache",
    label: "Semantic caching",
    shortDesc:
      "Reuse a saved final answer when scope, policy, and freshness allow.",
  },
  {
    id: "offline-batch",
    label: "Offline batching",
    shortDesc: "Queue non-urgent requests for asynchronous background runs.",
  },
  {
    id: "routing",
    label: "Model routing",
    shortDesc:
      "Send verified simple tasks to a smaller model and escalate hard ones.",
  },
];

const SCENARIOS: Scenario[] = [
  {
    id: "gift-guide",
    tabLabel: "1. Gift-guide chat",
    title: "Scenario 1: Live gift-guide chat",
    goal: "Shoppers chat live for unique book-gift ideas. Cut repeated input processing on the shared seasonal guide.",
    constraints: [
      "Live shopper waiting for an immediate answer.",
      "Same 5,000-token catalog guide starts every request.",
      "Each shopper asks for different tastes and budgets; current model stays fixed.",
    ],
    correct: "prompt-cache",
    outcomes: {
      "prompt-cache": {
        safe: true,
        verdict: "Safe match — reuses shared prompt computation on hits",
        explanation:
          "Keeping the unchanged 5,000-token catalog guide at the beginning lets a supported prompt cache reuse its prefix computation on a cache hit while generating a fresh, live recommendation on the current model.",
        costImpact: "Lower input cost on hits",
        waitImpact: "Live (faster first token on hits)",
        safetyImpact: "Fresh gift answer per shopper",
      },
      "semantic-cache": {
        safe: false,
        verdict: "Poor fit — gift requests are unique",
        explanation:
          "Each shopper brings different tastes, ages, and budgets, so saved final answers rarely match safely. A loose similarity threshold would return the wrong gift list.",
        costImpact: "Few safe cache hits",
        waitImpact: "Live",
        safetyImpact: "Risk of mismatched gift advice",
      },
      "offline-batch": {
        safe: false,
        verdict: "Breaks live UX — cannot meet live reply target",
        explanation:
          "Offline batch jobs run on a flexible background turnaround window and cannot reliably meet a live chat reply target.",
        costImpact: "Lower per-request rate",
        waitImpact: "Async window (misses live target)",
        safetyImpact: "Fails interactive wait target",
      },
      routing: {
        safe: false,
        verdict: "Breaks model constraint — still re-reads the guide",
        explanation:
          "This workload requires keeping the current model, and routing alone still re-processes the 5,000-token seasonal guide on every turn.",
        costImpact: "Changes model instead of prefix",
        waitImpact: "Live",
        safetyImpact: "Violates fixed-model rule",
      },
    },
  },
  {
    id: "shipping-faq",
    tabLabel: "2. Shipping FAQ",
    title: "Scenario 2: Public shipping-policy search",
    goal: "Shoppers type differently worded questions that all ask for the exact same public domestic shipping rates. Skip generating a new answer from scratch when a question matches that policy, keep live replies, and invalidate saved answers whenever rates change.",
    constraints: [
      "Live search bar; shoppers expect instant replies.",
      "Same public domestic shipping policy applies to every shopper.",
      "Saved answers are cleared immediately whenever shipping rates change.",
    ],
    correct: "semantic-cache",
    outcomes: {
      "prompt-cache": {
        safe: false,
        verdict: "Misses the goal — still generates from scratch",
        explanation:
          "Prompt caching can reuse a matching prefix if one is present, but it still runs model generation for every paraphrased question instead of reusing an approved final answer.",
        costImpact: "Still pays generation each time",
        waitImpact: "Live",
        safetyImpact: "Safe, but skips answer reuse",
      },
      "semantic-cache": {
        safe: true,
        verdict: "Safe match — reuses a scoped, current final answer",
        explanation:
          "Because every shopper in this scope is allowed to see the answer, the exact same shipping policy applies, and saved answers are invalidated whenever rates change, a shared semantic cache can skip repeat generation calls across paraphrases while filtering out unrelated policies.",
        costImpact: "Skips repeat generation calls",
        waitImpact: "Live (fast on cache hit)",
        safetyImpact: "Safe when scoped & invalidated",
      },
      "offline-batch": {
        safe: false,
        verdict: "Breaks live UX — search cannot use async turnaround",
        explanation:
          "Shoppers typing into a live shipping search bar need an immediate answer, which an asynchronous batch job cannot reliably meet.",
        costImpact: "Lower per-request rate",
        waitImpact: "Async window (misses live target)",
        safetyImpact: "Fails interactive wait target",
      },
      routing: {
        safe: false,
        verdict: "Misses the goal — regenerates every repeat",
        explanation:
          "Routing to a smaller model still generates a fresh answer for every repeated shipping question instead of reusing the approved answer.",
        costImpact: "Still pays per-question call",
        waitImpact: "Live",
        safetyImpact: "Does not reuse approved reply",
      },
    },
  },
  {
    id: "weekend-catalog",
    tabLabel: "3. Weekend tagging",
    title: "Scenario 3: Weekend catalog enrichment",
    goal: "Every Friday night, Harbor Books tags 15,000 backlist titles for Monday morning using its current model. Use the provider's lower-cost asynchronous batch rate.",
    constraints: [
      "No shopper is waiting live; weekend buffer fits a 24-hour window plus retries.",
      "Prompts are short with no eligible shared prefix.",
      "Every book needs its own tags, and the current model stays fixed.",
    ],
    correct: "offline-batch",
    outcomes: {
      "prompt-cache": {
        safe: false,
        verdict: "Not eligible — no long shared prefix",
        explanation:
          "These catalog prompts are too short to form an eligible shared prefix, and running them synchronously gives up the lower-cost asynchronous batch rate.",
        costImpact: "Pays synchronous rate",
        waitImpact: "Faster than needed",
        safetyImpact: "No prefix hits; misses batch rate",
      },
      "semantic-cache": {
        safe: false,
        verdict: "Poor fit — each book needs unique tags",
        explanation:
          "Each of the 15,000 backlist titles has its own plot and tone, so reusing another book's saved tags would mislabel the catalog.",
        costImpact: "Low safe hit rate",
        waitImpact: "Fast",
        safetyImpact: "Risk of wrong book tags",
      },
      "offline-batch": {
        safe: true,
        verdict: "Safe match — uses flexible turnaround for lower cost",
        explanation:
          "Submitting the 15,000 jobs to an asynchronous batch queue on Friday night takes advantage of the lower per-request rate while leaving weekend buffer time to verify outputs and retry any unfinished items before Monday.",
        costImpact: "Lower async bulk rate",
        waitImpact: "Async window (fits weekend)",
        safetyImpact: "Buffer allows retry checks",
      },
      routing: {
        safe: false,
        verdict: "Breaks model constraint — swaps the model",
        explanation:
          "The team requires keeping the current model for consistent catalog tagging, so routing to a different model violates the workload constraint.",
        costImpact: "Depends on model split",
        waitImpact: "Faster than needed",
        safetyImpact: "Violates fixed-model rule",
      },
    },
  },
  {
    id: "dispute-triage",
    tabLabel: "4. Inbox triage",
    title: "Scenario 4: Live moderation and dispute triage",
    goal: "Live messages arrive with short, unique prompts. Evaluations verified both the smaller model on routine flags (75%) and the upfront router's split on representative traffic including ambiguous refund disputes (25%).",
    constraints: [
      "Live replies required; prompts are short with no eligible shared prefix.",
      "Both small-model accuracy on routine flags and router escalation on ambiguous disputes were verified.",
      "Complex or uncertain refund disputes must still reach the stronger model.",
    ],
    correct: "routing",
    outcomes: {
      "prompt-cache": {
        safe: false,
        verdict: "Not eligible — prompts are too short",
        explanation:
          "Without a long, unchanged shared prefix that meets the provider's minimum length, prompt caching cannot deliver meaningful hits here.",
        costImpact: "No prefix savings",
        waitImpact: "Live",
        safetyImpact: "Still pays strong model on all",
      },
      "semantic-cache": {
        safe: false,
        verdict: "Unsafe — messages are unique and account-specific",
        explanation:
          "Moderation flags and refund disputes depend on each customer's specific message and order facts, so a shared answer cache risks wrong or leaked replies.",
        costImpact: "Few safe hits",
        waitImpact: "Live",
        safetyImpact: "High wrong-decision risk",
      },
      "offline-batch": {
        safe: false,
        verdict: "Breaks live UX — cannot meet live turnaround",
        explanation:
          "Live customer moderation and dispute handling cannot rely on an asynchronous batch turnaround window.",
        costImpact: "Lower async rate",
        waitImpact: "Async window (misses live target)",
        safetyImpact: "Fails live reply target",
      },
      routing: {
        safe: true,
        verdict: "Safe match — matches model size to verified task difficulty",
        explanation:
          "Because both the smaller model and the router's escalation split passed evaluation, an upfront router can typically lower average live cost and speed up routine flags—assuming total cost and latency including router overhead stay below calling the stronger model for every request—while sending complex or uncertain disputes to the stronger model.",
        costImpact: "Typically lower net cost",
        waitImpact: "Live (often faster net routine)",
        safetyImpact: "Hard/unsure cases escalate",
      },
    },
  },
  {
    id: "order-status",
    tabLabel: "5. Order status",
    title: "Scenario 5: Live account order-status helper",
    goal: 'Logged-in shoppers ask live questions like "Has my parcel left the warehouse?" Cut repeated input work on the shared guide while keeping replies live, fresh, and private.',
    constraints: [
      "Live shopper; shipment status can change minute by minute.",
      "Each shopper must only see their own authorized, freshly fetched order record.",
      "Long 3,500-token carrier-rules guide starts every request; current model stays fixed.",
    ],
    correct: "prompt-cache",
    outcomes: {
      "prompt-cache": {
        safe: true,
        verdict: "Safe match — reuses shared guide computation on hits",
        explanation:
          "With a supported prompt-cache boundary on the shared carrier-rules guide and fresh, authorized lookup for the shopper's order record at the end, the service can reuse guide computation on a cache hit without sharing final answers across accounts.",
        costImpact: "Lower input cost on hits",
        waitImpact: "Live (faster first token on hits)",
        safetyImpact: "Fresh, isolated per-user reply",
      },
      "semantic-cache": {
        safe: false,
        verdict: "High safety risk — privacy leak and stale status",
        explanation:
          'A shared semantic cache on "Has my parcel left the warehouse?" risks returning Customer A\'s private tracking details to Customer B, or showing a stale pre-shipment status right after a parcel leaves.',
        costImpact: "Would skip calls unsafely",
        waitImpact: "Live",
        safetyImpact: "Private data leak & staleness",
      },
      "offline-batch": {
        safe: false,
        verdict: "Breaks live UX — cannot meet live reply target",
        explanation:
          "A shopper checking live order status needs an immediate reply, which an asynchronous batch turnaround window cannot reliably meet.",
        costImpact: "Lower async rate",
        waitImpact: "Async window (misses live target)",
        safetyImpact: "Fails interactive wait target",
      },
      routing: {
        safe: false,
        verdict: "Breaks model constraint — still re-reads the guide",
        explanation:
          "The team must keep the current model, and routing does not remove the cost of re-processing the 3,500-token carrier guide on every turn.",
        costImpact: "Changes model instead of prefix",
        waitImpact: "Live",
        safetyImpact: "Violates fixed-model rule",
      },
    },
  },
];

export function WorkloadMatcherLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [choices, setChoices] = useState<Partial<Record<string, LeverId>>>({});
  const feedbackId = useId();

  const scenario = SCENARIOS[activeIndex];
  const selectedLever = choices[scenario.id] ?? null;
  const outcome = selectedLever ? scenario.outcomes[selectedLever] : null;

  const safeCount = SCENARIOS.filter(
    (s) => choices[s.id] && choices[s.id] === s.correct,
  ).length;

  function handleSelect(leverId: LeverId) {
    setChoices((prev) => ({ ...prev, [scenario.id]: leverId }));
  }

  function handleReset() {
    setChoices({});
    setActiveIndex(0);
  }

  return (
    <div className={styles.lab} data-testid="workload-matcher-lab">
      <div className={styles.labHeader}>
        <p className={styles.labSubtitle}>
          Harbor Books — Workload Matcher (Illustrative simulation)
        </p>
        <span className={styles.progressBadge} data-testid="safe-count">
          Safe matches: {safeCount} of {SCENARIOS.length}
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose a Harbor Books workload scenario"
      >
        {SCENARIOS.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          const isSolved = choices[item.id] === item.correct;
          return (
            <button
              key={item.id}
              type="button"
              className={styles.tabBtn}
              aria-pressed={isCurrent}
              onClick={() => setActiveIndex(idx)}
            >
              {item.tabLabel}
              {isSolved ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.scenarioPanel}>
        <h3 className={styles.scenarioTitle}>{scenario.title}</h3>
        <p className={styles.scenarioPrompt}>{scenario.goal}</p>

        <div className={styles.constraintsBox}>
          <p className={styles.constraintsTitle}>Workload constraints:</p>
          <ul>
            {scenario.constraints.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <div
          className={styles.optionList}
          role="group"
          aria-label={`Choose a lever for ${scenario.title}`}
          aria-describedby={feedbackId}
        >
          {LEVERS.map((lever) => {
            const isSelected = selectedLever === lever.id;
            return (
              <button
                key={lever.id}
                type="button"
                className={styles.optionBtn}
                aria-pressed={isSelected}
                onClick={() => handleSelect(lever.id)}
              >
                <span className={styles.optionTitle}>{lever.label}</span>
                <span className={styles.optionHint}>{lever.shortDesc}</span>
              </button>
            );
          })}
        </div>

        <div
          id={feedbackId}
          aria-live="polite"
          aria-atomic="true"
          className={styles.feedbackBox}
          data-result={outcome ? (outcome.safe ? "safe" : "risky") : "idle"}
        >
          {outcome ? (
            <>
              <p className={styles.feedbackLabel}>
                {outcome.safe ? "✓ " : "⚠ "}
                {outcome.verdict}
              </p>
              <p className={styles.feedbackBody}>{outcome.explanation}</p>
              <div className={styles.metricsRow}>
                <div className={styles.metricChip}>
                  <span className={styles.metricName}>Cost effect</span>
                  <span className={styles.metricValue}>
                    {outcome.costImpact}
                  </span>
                </div>
                <div className={styles.metricChip}>
                  <span className={styles.metricName}>Wait time</span>
                  <span className={styles.metricValue}>
                    {outcome.waitImpact}
                  </span>
                </div>
                <div className={styles.metricChip}>
                  <span className={styles.metricName}>Safety check</span>
                  <span className={styles.metricValue}>
                    {outcome.safetyImpact}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className={styles.feedbackBody}>
              Ask:{" "}
              <em>Where can this workload safely avoid cost or waiting?</em>{" "}
              Select a lever above to inspect its illustrative cost, wait-time,
              and safety outcome.
            </p>
          )}
        </div>
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryHeader}>
          <h3>Your workload plan</h3>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={handleReset}
          >
            Reset lab
          </button>
        </div>
        <ul className={styles.summaryList}>
          {SCENARIOS.map((item) => {
            const pick = choices[item.id];
            const pickLabel = pick
              ? LEVERS.find((l) => l.id === pick)?.label
              : "Not chosen yet";
            const status = !pick
              ? "Pending"
              : pick === item.correct
                ? "Safe match"
                : "Needs rethink";
            return (
              <li key={item.id} className={styles.summaryItem}>
                <span>
                  <strong>{item.tabLabel}:</strong> {pickLabel}
                </span>
                <span className={styles.statusTag}>{status}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        Illustrative simulation only: cost, wait-time, and safety labels show
        simplified qualitative trade-offs, not live provider pricing or
        guaranteed service-level measurements.
      </p>
    </div>
  );
}
