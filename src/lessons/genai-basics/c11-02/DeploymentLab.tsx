"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type DeploymentMode = "hosted" | "self-managed" | "local";

interface ModeOption {
  id: DeploymentMode;
  label: string;
  description: string;
}

interface WorkloadScenario {
  id: string;
  tabLabel: string;
  title: string;
  summary: string;
  facts: string[];
  bestMode: DeploymentMode;
  feedback: Record<DeploymentMode, { heading: string; detail: string }>;
}

const MODE_OPTIONS: ModeOption[] = [
  {
    id: "hosted",
    label: "Hosted API",
    description:
      "Inference runs on a vendor-operated remote service; the vendor runs the model servers.",
  },
  {
    id: "self-managed",
    label: "Self-managed serving",
    description:
      "Inference runs on remote servers your team operates inside your cloud network or data center.",
  },
  {
    id: "local",
    label: "Local execution",
    description:
      "Inference runs directly on the user's own device with no remote inference call required.",
  },
];

const WORKLOADS: WorkloadScenario[] = [
  {
    id: "portal",
    tabLabel: "1. Customer portal",
    title: "Customer web-portal Q&A helper",
    summary:
      "Customers check repair scheduling and service policies from the public website.",
    facts: [
      "Traffic pattern: low overall and spiky—busy Monday mornings, nearly empty overnight.",
      "Devices: must work on older customer phones and browsers that cannot run the required model locally.",
      "Team ops: a two-person web team with no capacity to operate model servers.",
      "Policy and billing: an approved pay-per-use vendor API meets privacy and quality requirements.",
    ],
    bestMode: "hosted",
    feedback: {
      hosted: {
        heading: "Best fit — Hosted API",
        detail:
          "The vendor operates the model servers, pay-per-use avoids paying for idle overnight capacity, and older customer phones do not need to run the model locally.",
      },
      "self-managed": {
        heading: "Mismatch — too much ops work and idle capacity",
        detail:
          "A two-person web team has no capacity to run model servers, and running dedicated servers for spiky traffic risks paying for idle overnight capacity.",
      },
      local: {
        heading: "Mismatch — customer devices cannot run it",
        detail:
          "The prompt states that older customer phones and browsers cannot run the required model locally, so on-device inference will fail for those visitors.",
      },
    },
  },
  {
    id: "compliance",
    tabLabel: "2. Compliance archive",
    title: "Internal compliance report pipeline",
    summary:
      "An unattended nightly and daytime scheduled batch job (processing groups of files automatically) summarizes regulated safety inspection reports.",
    facts: [
      "Workload shape: centralized, unattended 24/7 high-volume batch pipeline.",
      "Data boundary: policy requires raw reports to be processed on Northwind-operated servers inside its virtual private cloud (VPC), not sent to a vendor-operated serving service.",
      "Team ops: Northwind's platform team already operates suitable GPU servers inside that VPC.",
      "Connectivity: runs inside the company's private cloud, not on individual user devices.",
    ],
    bestMode: "self-managed",
    feedback: {
      hosted: {
        heading: "Mismatch — crosses the operator boundary",
        detail:
          "Even over a private network link, a hosted API sends raw reports to a vendor-operated serving service, which breaks the policy requiring Northwind-operated servers.",
      },
      "self-managed": {
        heading: "Best fit — Self-managed serving",
        detail:
          "Raw reports stay on Northwind-operated servers inside its VPC, the platform team can run the serving stack, and steady 24/7 volume keeps that capacity busy.",
      },
      local: {
        heading: "Mismatch — breaks the server-operator policy",
        detail:
          "The stated policy requires raw reports to be processed on Northwind-operated servers inside its private cloud network, not on individual user devices.",
      },
    },
  },
  {
    id: "tablet",
    tabLabel: "3. Basement tablet",
    title: "Field-technician tablet note cleaner",
    summary:
      "Technicians tidy up short boiler-inspection notes while standing in mechanical rooms.",
    facts: [
      "Connectivity: technicians must be able to clean up notes on site even when basements have zero cell or Wi-Fi signal.",
      "Devices: company-issued rugged tablets with the app and a compact model pre-installed before dispatch.",
      "Performance: the pre-installed model meets required quality and speed on those tablets.",
      "Dependencies: inference needs no online lookup or remote server call.",
    ],
    bestMode: "local",
    feedback: {
      hosted: {
        heading: "Mismatch — breaks without a network",
        detail:
          "A hosted API requires a network connection to a remote vendor service, so technicians in basements with no signal could not clean up their notes.",
      },
      "self-managed": {
        heading: "Mismatch — still requires a network",
        detail:
          "Self-managed serving runs on remote servers, so the tablet still needs a network path (such as cell or Wi-Fi) to reach the server.",
      },
      local: {
        heading: "Best fit — Local execution",
        detail:
          "Inference runs directly on the rugged tablet with no network call, and the pre-installed compact model already meets the quality and speed requirements.",
      },
    },
  },
  {
    id: "pilot",
    tabLabel: "4. Office pilot",
    title: "Internal estimate-drafting pilot",
    summary:
      "Fifteen office staff test a new estimate-drafting helper for 30 minutes each workday.",
    facts: [
      "Traffic pattern: very low usage—15 staff for 30 minutes a day.",
      "Devices: runs inside an existing browser app on locked-down managed office laptops that cannot run the required model locally.",
      "Policy and timeline: an approved pay-per-use hosted API meets policy for estimate text and is ready to integrate this week.",
      "Team ops: no budget or staff to set up and operate model servers.",
    ],
    bestMode: "hosted",
    feedback: {
      hosted: {
        heading: "Best fit — Hosted API",
        detail:
          "Even for an internal tool, low daily usage, locked-down laptops, an approved pay-per-use vendor API, and zero server-ops staff point directly to a hosted API.",
      },
      "self-managed": {
        heading: "Mismatch — overkill for a 30-minute pilot",
        detail:
          "Standing up and operating model servers for 15 people using an app 30 minutes a day adds ops burden and idle capacity cost that the team has no budget or staff to carry.",
      },
      local: {
        heading: "Mismatch — managed laptops cannot run it",
        detail:
          "The prompt states that the locked-down office laptops cannot run the required model locally inside the browser app.",
      },
    },
  },
];

const MODE_LABELS: Record<DeploymentMode, string> = {
  hosted: "Hosted API",
  "self-managed": "Self-managed serving",
  local: "Local execution",
};

export function DeploymentLab() {
  const [activeId, setActiveId] = useState<string>(WORKLOADS[0].id);
  const [choices, setChoices] = useState<Record<string, DeploymentMode | null>>(
    {
      portal: null,
      compliance: null,
      tablet: null,
      pilot: null,
    },
  );
  const feedbackId = useId();

  const current =
    WORKLOADS.find((item) => item.id === activeId) ?? WORKLOADS[0];
  const selected = choices[current.id];
  const isFit = selected !== null && selected === current.bestMode;

  const matchedCount = WORKLOADS.filter(
    (item) => choices[item.id] === item.bestMode,
  ).length;

  function choose(mode: DeploymentMode) {
    setChoices((prev) => ({ ...prev, [current.id]: mode }));
  }

  function resetAll() {
    setChoices({
      portal: null,
      compliance: null,
      tablet: null,
      pilot: null,
    });
    setActiveId(WORKLOADS[0].id);
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>
          Northwind Repair — Deployment Decision Lab
        </p>
        <span className={styles.progressBadge}>
          Matched workloads: {matchedCount} of {WORKLOADS.length}
        </span>
      </div>

      <div
        className={styles.tabRow}
        role="group"
        aria-label="Choose a Northwind Repair workload"
      >
        {WORKLOADS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.tabBtn}
            aria-pressed={item.id === current.id}
            onClick={() => setActiveId(item.id)}
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      <div className={styles.workloadCard}>
        <h3 className={styles.workloadHeading}>{current.title}</h3>
        <p className={styles.workloadSummary}>{current.summary}</p>

        <div className={styles.factsBox}>
          <p className={styles.factsTitle}>Stated workload constraints</p>
          <ul className={styles.factsList}>
            {current.facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <div
          className={styles.optionList}
          role="group"
          aria-label={`Choose deployment mode for ${current.title}`}
          aria-describedby={feedbackId}
        >
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={styles.optionBtn}
              aria-pressed={selected === option.id}
              onClick={() => choose(option.id)}
            >
              <span className={styles.optionName}>{option.label}</span>
              <span className={styles.optionHint}>{option.description}</span>
            </button>
          ))}
        </div>

        <div
          id={feedbackId}
          aria-live="polite"
          aria-atomic="true"
          className={styles.feedbackBox}
          data-result={selected ? (isFit ? "fit" : "mismatch") : "idle"}
        >
          {selected ? (
            <>
              <p className={styles.feedbackLabel}>
                {current.feedback[selected].heading}
              </p>
              <p className={styles.feedbackBody}>
                {current.feedback[selected].detail}
              </p>
            </>
          ) : (
            <p className={styles.feedbackBody}>
              Pick a deployment mode above to see whether it fits these
              constraints or what breaks.
            </p>
          )}
        </div>
      </div>

      <div className={styles.summaryCard}>
        <div className={styles.summaryHeader}>
          <h3>Your deployment plan</h3>
          <button type="button" className={styles.resetBtn} onClick={resetAll}>
            Reset choices
          </button>
        </div>
        <ul className={styles.summaryList}>
          {WORKLOADS.map((item) => {
            const pick = choices[item.id];
            const status =
              pick === null
                ? "Not chosen"
                : pick === item.bestMode
                  ? "Best fit"
                  : "Mismatch";
            return (
              <li key={item.id} className={styles.summaryItem}>
                <div className={styles.summaryItemHead}>
                  <span>{item.tabLabel}</span>
                  <span className={styles.statusTag}>{status}</span>
                </div>
                <p className={styles.summaryText}>
                  {pick === null
                    ? "Choose a mode above."
                    : `Selected: ${MODE_LABELS[pick]}`}
                </p>
              </li>
            );
          })}
        </ul>
      </div>

      <p className={styles.disclosure}>
        Simplified teaching exercise: these Northwind Repair scenarios isolate
        clear constraint boundaries to practice the core trade-offs. Real
        production decisions also weigh pricing quotes, latency targets, and
        hybrid setups.
      </p>
    </div>
  );
}
