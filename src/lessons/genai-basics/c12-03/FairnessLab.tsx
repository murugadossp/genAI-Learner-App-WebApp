"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type PolicyId = "policy-a" | "policy-b" | "policy-c";

interface GroupOutcome {
  shortlisted: number;
  qualifiedShortlisted: number;
  qualifiedTotal: number;
  unqualifiedShortlisted: number;
  unqualifiedTotal: number;
  selectionRate: number;
  equalOpportunityRate: number;
  falsePositiveRate: number;
}

interface PolicySpec {
  id: PolicyId;
  label: string;
  shortLabel: string;
  ruleSummary: string;
  totalShortlisted: number;
  northside: GroupOutcome;
  southside: GroupOutcome;
  tradeoffNote: string;
  legalCaveat?: string;
}

const POLICIES: PolicySpec[] = [
  {
    id: "policy-a",
    label: "Policy A: Strict single cutoff",
    shortLabel: "Strong only for both",
    ruleSummary:
      "Shortlist only applicants in the Strong band for both Northside and Southside (80 of 200 total shortlisted).",
    totalShortlisted: 80,
    northside: {
      shortlisted: 46,
      qualifiedShortlisted: 42,
      qualifiedTotal: 60,
      unqualifiedShortlisted: 4,
      unqualifiedTotal: 40,
      selectionRate: 46,
      equalOpportunityRate: 70,
      falsePositiveRate: 10,
    },
    southside: {
      shortlisted: 34,
      qualifiedShortlisted: 28,
      qualifiedTotal: 40,
      unqualifiedShortlisted: 6,
      unqualifiedTotal: 60,
      selectionRate: 34,
      equalOpportunityRate: 70,
      falsePositiveRate: 10,
    },
    tradeoffNote:
      "Meets equalized odds (both qualified catch rate at 70% and false-positive rate at 10% match across groups), but leaves a 12-point demographic parity gap (46% vs 34% overall shortlisted).",
  },
  {
    id: "policy-b",
    label: "Policy B: Equal shortlist rate",
    shortLabel: "Match 46% rate (illustrative)",
    ruleSummary:
      "Illustrative comparison: shortlist Strong only for Northside and Strong + Borderline for Southside so both groups have a 46% shortlist rate (92 of 200 total shortlisted).",
    totalShortlisted: 92,
    northside: {
      shortlisted: 46,
      qualifiedShortlisted: 42,
      qualifiedTotal: 60,
      unqualifiedShortlisted: 4,
      unqualifiedTotal: 40,
      selectionRate: 46,
      equalOpportunityRate: 70,
      falsePositiveRate: 10,
    },
    southside: {
      shortlisted: 46,
      qualifiedShortlisted: 34,
      qualifiedTotal: 40,
      unqualifiedShortlisted: 12,
      unqualifiedTotal: 60,
      selectionRate: 46,
      equalOpportunityRate: 85,
      falsePositiveRate: 20,
    },
    tradeoffNote:
      "Meets demographic parity (46% vs 46% overall shortlisted), but breaks equal opportunity (70% vs 85%) and false-positive parity (10% vs 20%).",
    legalCaveat:
      "Illustrative comparison only: Policy B uses group membership at decision time to set different cutoffs. Whether group-specific cutoffs are legal depends on the attribute, jurisdiction, and domain—for example, U.S. Title VII restricts adjusting employment-test cutoffs based on protected traits like race or sex. In practice, teams often address disparities through outreach, training, or better features and labels instead.",
  },
  {
    id: "policy-c",
    label: "Policy C: Broad single cutoff",
    shortLabel: "Strong + Borderline for both",
    ruleSummary:
      "Shortlist both Strong and Borderline applicants for Northside and Southside (112 of 200 total shortlisted).",
    totalShortlisted: 112,
    northside: {
      shortlisted: 66,
      qualifiedShortlisted: 54,
      qualifiedTotal: 60,
      unqualifiedShortlisted: 12,
      unqualifiedTotal: 40,
      selectionRate: 66,
      equalOpportunityRate: 90,
      falsePositiveRate: 30,
    },
    southside: {
      shortlisted: 46,
      qualifiedShortlisted: 34,
      qualifiedTotal: 40,
      unqualifiedShortlisted: 12,
      unqualifiedTotal: 60,
      selectionRate: 46,
      equalOpportunityRate: 85,
      falsePositiveRate: 20,
    },
    tradeoffNote:
      "Catches the most qualified applicants overall (88 of 100 across both groups), but widens the demographic parity gap to 20 points (66% vs 46%) and raises false-positive rates to 30% vs 20%.",
  },
];

interface AuditQuestion {
  id: string;
  prompt: string;
  correct: PolicyId;
  correctFeedback: string;
  wrongFeedback: Record<PolicyId, string>;
}

const AUDIT_QUESTIONS: AuditQuestion[] = [
  {
    id: "audit-equalized-odds",
    prompt:
      "1. Which policy meets equalized odds (0-point gap on both equal opportunity and false-positive parity)?",
    correct: "policy-a",
    correctFeedback:
      "Correct. Policy A matches both qualified catch rate (70% vs 70%) and false-positive rate (10% vs 10%) across Northside and Southside.",
    wrongFeedback: {
      "policy-a": "",
      "policy-b":
        "Not quite. Policy B matches overall shortlist rates (46% vs 46%), but opens a 15-point gap in equal opportunity (70% vs 85%) and a 10-point gap in false positives (10% vs 20%).",
      "policy-c":
        "Not quite. Policy C leaves a 5-point gap in equal opportunity (90% vs 85%) and a 10-point gap in false positives (30% vs 20%).",
    },
  },
  {
    id: "audit-demographic-parity",
    prompt:
      "2. Which policy meets demographic parity (the same overall shortlist rate for both neighborhoods)?",
    correct: "policy-b",
    correctFeedback:
      "Correct. Only Policy B shortlists 46% of Northside applicants and 46% of Southside applicants.",
    wrongFeedback: {
      "policy-a":
        "Not quite. Policy A shortlists 46% of Northside applicants versus 34% of Southside applicants—a 12-point gap.",
      "policy-b": "",
      "policy-c":
        "Not quite. Policy C shortlists 66% of Northside applicants versus 46% of Southside applicants—a 20-point gap.",
    },
  },
  {
    id: "audit-most-qualified",
    prompt:
      "3. Which policy shortlists the most qualified applicants overall, while also creating the largest demographic-parity gap?",
    correct: "policy-c",
    correctFeedback:
      "Correct. Policy C shortlists 88 qualified applicants (54 Northside + 34 Southside), more than Policy A (70) or Policy B (76), while widening the overall selection-rate gap to 20 points.",
    wrongFeedback: {
      "policy-a":
        "Not quite. Policy A shortlists 70 qualified applicants (42 + 28) and has a 12-point demographic-parity gap.",
      "policy-b":
        "Not quite. Policy B shortlists 76 qualified applicants (42 + 34) and has a 0-point demographic-parity gap.",
      "policy-c": "",
    },
  },
];

export function FairnessLab() {
  const [selectedPolicyId, setSelectedPolicyId] =
    useState<PolicyId>("policy-a");
  const [answers, setAnswers] = useState<Partial<Record<string, PolicyId>>>({});
  const [announcement, setAnnouncement] = useState<string>("");
  const liveId = useId();

  const policy = POLICIES.find((p) => p.id === selectedPolicyId) ?? POLICIES[0];

  const solvedCount = AUDIT_QUESTIONS.filter(
    (q) => answers[q.id] === q.correct,
  ).length;

  const metrics = [
    {
      name: "Demographic parity",
      description: "Overall share of applicants shortlisted",
      north: policy.northside.selectionRate,
      south: policy.southside.selectionRate,
    },
    {
      name: "Equal opportunity",
      description: "Share of qualified applicants shortlisted",
      north: policy.northside.equalOpportunityRate,
      south: policy.southside.equalOpportunityRate,
    },
    {
      name: "False-positive parity",
      description: "Share of unqualified applicants shortlisted",
      north: policy.northside.falsePositiveRate,
      south: policy.southside.falsePositiveRate,
    },
  ];

  function handleSelectPolicy(next: PolicySpec) {
    setSelectedPolicyId(next.id);
    setAnnouncement(
      `${next.label} selected. Total shortlisted: ${next.totalShortlisted} of 200. ${next.tradeoffNote}`,
    );
  }

  function handleAuditChoice(question: AuditQuestion, choice: PolicyId) {
    setAnswers((prev) => ({ ...prev, [question.id]: choice }));
    const message =
      choice === question.correct
        ? question.correctFeedback
        : question.wrongFeedback[choice];
    setAnnouncement(`Audit ${question.prompt.slice(0, 2)} ${message}`);
  }

  function handleReset() {
    setSelectedPolicyId("policy-a");
    setAnswers({});
    setAnnouncement("Lab reset to Policy A with all audit checks cleared.");
  }

  return (
    <div className={styles.labCard} data-testid="fairness-lab">
      <div className={styles.labHeader}>
        <strong>
          GrantScreen policy explorer (fictional audit of 200 applicants)
        </strong>
        <span className={styles.labStatus}>
          Audits solved: {solvedCount} of {AUDIT_QUESTIONS.length}
        </span>
      </div>

      <div
        className={styles.policyGroup}
        role="group"
        aria-label="Choose a screening cutoff policy"
      >
        {POLICIES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.policyBtn}
            aria-pressed={p.id === selectedPolicyId}
            onClick={() => handleSelectPolicy(p)}
          >
            <span className={styles.policyBtnTitle}>{p.label}</span>
            <span className={styles.policyBtnSub}>{p.shortLabel}</span>
          </button>
        ))}
      </div>

      <div className={styles.policySummary}>
        <p>
          <strong>Rule:</strong> {policy.ruleSummary}
        </p>
        <p>
          <strong>Trade-off:</strong> {policy.tradeoffNote}
        </p>
        {policy.legalCaveat && (
          <div className={styles.caveat} role="note">
            <strong>Important legal caveat:</strong> {policy.legalCaveat}
          </div>
        )}
      </div>

      <div className={styles.groupGrid}>
        <div className={styles.groupCard}>
          <h3>Northside (100 applicants · 60 qualified)</h3>
          <ul className={styles.statList}>
            <li className={styles.statRow}>
              <span>Shortlisted overall</span>
              <span className={styles.statValue}>
                {policy.northside.shortlisted} / 100 (
                {policy.northside.selectionRate}%)
              </span>
            </li>
            <li className={styles.statRow}>
              <span>Qualified shortlisted</span>
              <span className={styles.statValue}>
                {policy.northside.qualifiedShortlisted} /{" "}
                {policy.northside.qualifiedTotal} (
                {policy.northside.equalOpportunityRate}%)
              </span>
            </li>
            <li className={styles.statRow}>
              <span>Unqualified shortlisted</span>
              <span className={styles.statValue}>
                {policy.northside.unqualifiedShortlisted} /{" "}
                {policy.northside.unqualifiedTotal} (
                {policy.northside.falsePositiveRate}%)
              </span>
            </li>
          </ul>
        </div>

        <div className={styles.groupCard}>
          <h3>Southside (100 applicants · 40 qualified)</h3>
          <ul className={styles.statList}>
            <li className={styles.statRow}>
              <span>Shortlisted overall</span>
              <span className={styles.statValue}>
                {policy.southside.shortlisted} / 100 (
                {policy.southside.selectionRate}%)
              </span>
            </li>
            <li className={styles.statRow}>
              <span>Qualified shortlisted</span>
              <span className={styles.statValue}>
                {policy.southside.qualifiedShortlisted} /{" "}
                {policy.southside.qualifiedTotal} (
                {policy.southside.equalOpportunityRate}%)
              </span>
            </li>
            <li className={styles.statRow}>
              <span>Unqualified shortlisted</span>
              <span className={styles.statValue}>
                {policy.southside.unqualifiedShortlisted} /{" "}
                {policy.southside.unqualifiedTotal} (
                {policy.southside.falsePositiveRate}%)
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.metricsGrid}>
        {metrics.map((m) => {
          const gap = Math.abs(m.north - m.south);
          const met = gap === 0;
          return (
            <div key={m.name} className={styles.metricCard}>
              <div className={styles.metricHeader}>
                <p className={styles.metricTitle}>{m.name}</p>
                <span className={met ? styles.badgeMet : styles.badgeGap}>
                  {met ? "Met (0-pt gap)" : `${gap}-pt gap`}
                </span>
              </div>
              <p className={styles.metricDesc}>{m.description}</p>
              <div className={styles.barGroup}>
                <div className={styles.barLabelRow}>
                  <span>Northside</span>
                  <strong>{m.north}%</strong>
                </div>
                <div className={styles.barTrack} aria-hidden="true">
                  <div
                    className={styles.barFillNorth}
                    style={{ width: `${m.north}%` }}
                  />
                </div>
                <div className={styles.barLabelRow}>
                  <span>Southside</span>
                  <strong>{m.south}%</strong>
                </div>
                <div className={styles.barTrack} aria-hidden="true">
                  <div
                    className={styles.barFillSouth}
                    style={{ width: `${m.south}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.auditBox}>
        <h3>Test your reading</h3>
        <p className="micro">
          Inspect the policies above, then match each audit question to the
          policy that fits.
        </p>
        <div className={styles.auditList}>
          {AUDIT_QUESTIONS.map((q) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correct;
            const feedbackId = `${q.id}-feedback`;
            return (
              <div key={q.id} className={styles.auditItem}>
                <p className={styles.auditPrompt} id={`${q.id}-prompt`}>
                  {q.prompt}
                </p>
                <div
                  className={styles.auditChoices}
                  role="group"
                  aria-labelledby={`${q.id}-prompt`}
                  aria-describedby={chosen ? feedbackId : undefined}
                >
                  {POLICIES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={styles.choiceBtn}
                      aria-pressed={chosen === p.id}
                      onClick={() => handleAuditChoice(q, p.id)}
                    >
                      {p.label.split(":")[0]}
                    </button>
                  ))}
                </div>
                {chosen && (
                  <div
                    id={feedbackId}
                    className={`${styles.auditFeedback} ${
                      isCorrect
                        ? styles.auditFeedbackOk
                        : styles.auditFeedbackRetry
                    }`}
                  >
                    {isCorrect ? q.correctFeedback : q.wrongFeedback[chosen]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.labFooter}>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset explorer
        </button>
        <div
          id={liveId}
          aria-live="polite"
          aria-atomic="true"
          className="visually-hidden"
        >
          {announcement}
        </div>
      </div>

      <p className={styles.disclosure}>
        Fictional, simplified numbers (100 applicants per neighborhood) created
        to isolate how fairness measures behave when group base rates differ.
        Real fairness audits also inspect overlapping subgroups, label quality,
        legal constraints, and human recourse.
      </p>
    </div>
  );
}
