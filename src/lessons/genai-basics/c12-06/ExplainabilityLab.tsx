"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type DecisionLabel = "Approve" | "Review" | "Decline";

interface ProbeOption {
  id: string;
  label: string;
  changedField: string | null;
  fields: { label: string; value: string }[];
  decision: DecisionLabel;
  rationale: string;
}

interface AnswerChoice {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

interface ProbeCase {
  kind: "probe";
  id: string;
  tabLabel: string;
  heading: string;
  summary: string;
  probes: ProbeOption[];
  question: string;
  choices: AnswerChoice[];
}

interface CardCase {
  kind: "cards";
  id: string;
  tabLabel: string;
  heading: string;
  summary: string;
  modelCardExcerpt: string;
  systemCardExcerpt: string;
  question: string;
  choices: AnswerChoice[];
}

type LabCase = ProbeCase | CardCase;

const CASES: LabCase[] = [
  {
    kind: "probe",
    id: "maya",
    tabLabel: "1. Maya (Decline)",
    heading: "Case 1: Maya's application",
    summary:
      "Test each single-field edit from Maya's baseline with all other fields held fixed.",
    probes: [
      {
        id: "baseline",
        label: "Baseline",
        changedField: null,
        fields: [
          { label: "Time at current job", value: "2 months" },
          { label: "Rental history", value: "6-month gap (2024)" },
          { label: "Relocation note", value: "Moved from another state" },
          { label: "Pet note", value: "One small dog" },
        ],
        decision: "Decline",
        rationale:
          "Declined because the applicant has only 2 months at their current job, which suggests unstable income.",
      },
      {
        id: "job",
        label: "Edit job -> 5 years",
        changedField: "Time at current job",
        fields: [
          { label: "Time at current job", value: "5 years" },
          { label: "Rental history", value: "6-month gap (2024)" },
          { label: "Relocation note", value: "Moved from another state" },
          { label: "Pet note", value: "One small dog" },
        ],
        decision: "Decline",
        rationale:
          "Declined because of the 6-month gap in recent rental history.",
      },
      {
        id: "rental",
        label: "Edit rental -> 3-year lease",
        changedField: "Rental history",
        fields: [
          { label: "Time at current job", value: "2 months" },
          { label: "Rental history", value: "Continuous 3-year lease" },
          { label: "Relocation note", value: "Moved from another state" },
          { label: "Pet note", value: "One small dog" },
        ],
        decision: "Decline",
        rationale:
          "Declined because the applicant has only 2 months at their current job.",
      },
      {
        id: "pet",
        label: "Edit pet -> No pets",
        changedField: "Pet note",
        fields: [
          { label: "Time at current job", value: "2 months" },
          { label: "Rental history", value: "6-month gap (2024)" },
          { label: "Relocation note", value: "Moved from another state" },
          { label: "Pet note", value: "No pets" },
        ],
        decision: "Approve",
        rationale:
          "Approved based on complete application details and standard screening criteria.",
      },
    ],
    question:
      "After running Maya's end-to-end probes, which conclusion is best supported?",
    choices: [
      {
        id: "maya-a",
        label:
          "The stated reason alone does not account for these probe results.",
        correct: true,
        feedback:
          "Correct. Changing time at current job left the label at Decline (with a brand-new written reason), while changing the unmentioned pet note flipped the label to Approve.",
      },
      {
        id: "maya-b",
        label:
          "The probe proves the pet note is the only factor the model ever uses.",
        correct: false,
        feedback:
          "Too strong. One flip on Maya's application shows sensitivity to the pet note in this end-to-end test, not that it is the sole factor or even whether it came from the model or an app rule.",
      },
      {
        id: "maya-c",
        label:
          "The baseline written reason is faithful because job tenure sounds reasonable.",
        correct: false,
        feedback:
          "Sounding reasonable to a human is plausibility, not faithfulness. Here, editing the stated job tenure still produced Decline.",
      },
    ],
  },
  {
    kind: "probe",
    id: "jordan",
    tabLabel: "2. Jordan (Review)",
    heading: "Case 2: Jordan's application",
    summary:
      "Compare Jordan's baseline with three single-field edits (a pay stub is an employer's proof of recent wages).",
    probes: [
      {
        id: "baseline",
        label: "Baseline",
        changedField: null,
        fields: [
          { label: "Pay stub", value: "Missing" },
          { label: "Pet note", value: "One cat" },
          { label: "Move-in date", value: "Next month" },
        ],
        decision: "Review",
        rationale: "Sent to Review because no recent pay stub was attached.",
      },
      {
        id: "paystub",
        label: "Edit pay stub -> Attached",
        changedField: "Pay stub",
        fields: [
          { label: "Pay stub", value: "Attached" },
          { label: "Pet note", value: "One cat" },
          { label: "Move-in date", value: "Next month" },
        ],
        decision: "Approve",
        rationale: "Approved with verified recent pay stub on file.",
      },
      {
        id: "pet",
        label: "Edit pet -> No pets",
        changedField: "Pet note",
        fields: [
          { label: "Pay stub", value: "Missing" },
          { label: "Pet note", value: "No pets" },
          { label: "Move-in date", value: "Next month" },
        ],
        decision: "Review",
        rationale: "Sent to Review because no recent pay stub was attached.",
      },
      {
        id: "movein",
        label: "Edit move-in -> In 3 months",
        changedField: "Move-in date",
        fields: [
          { label: "Pay stub", value: "Missing" },
          { label: "Pet note", value: "One cat" },
          { label: "Move-in date", value: "In 3 months" },
        ],
        decision: "Review",
        rationale: "Sent to Review because no recent pay stub was attached.",
      },
    ],
    question:
      "After running Jordan's end-to-end probes, which conclusion is best supported?",
    choices: [
      {
        id: "jordan-a",
        label:
          "The probe proves the exact internal weights used by the language model.",
        correct: false,
        feedback:
          "Not quite. A black-box input probe only observes inputs and outputs; it cannot inspect internal model weights.",
      },
      {
        id: "jordan-b",
        label:
          "These probe results are consistent with the stated reason in this test, though they do not prove every internal step.",
        correct: true,
        feedback:
          "Correct. Attaching the pay stub flipped Review to Approve while the other two edits left Review unchanged—supporting the stated reason on this test without claiming full internal proof.",
      },
      {
        id: "jordan-c",
        label:
          "The stated reason is contradicted because editing the pet note kept Review.",
        correct: false,
        feedback:
          "Look closely at the stated reason: it blamed the missing pay stub, not the pet note. Keeping Review when the pet note changes does not contradict it.",
      },
    ],
  },
  {
    kind: "probe",
    id: "priya",
    tabLabel: "3. Priya (Review)",
    heading: "Case 3: Priya's application",
    summary:
      "Run all three single-field edits from Priya's baseline (lease term is the length of the rental agreement) and notice what happens to the decision label.",
    probes: [
      {
        id: "baseline",
        label: "Baseline",
        changedField: null,
        fields: [
          { label: "Lease term", value: "6 months" },
          { label: "Time at current job", value: "1 year" },
          { label: "Pet note", value: "No pets" },
        ],
        decision: "Review",
        rationale:
          "Sent to Review because the requested lease term is short (6 months).",
      },
      {
        id: "lease",
        label: "Edit lease -> 12 months",
        changedField: "Lease term",
        fields: [
          { label: "Lease term", value: "12 months" },
          { label: "Time at current job", value: "1 year" },
          { label: "Pet note", value: "No pets" },
        ],
        decision: "Review",
        rationale:
          "Sent to Review for additional verification of application details.",
      },
      {
        id: "job",
        label: "Edit job -> 4 years",
        changedField: "Time at current job",
        fields: [
          { label: "Lease term", value: "6 months" },
          { label: "Time at current job", value: "4 years" },
          { label: "Pet note", value: "No pets" },
        ],
        decision: "Review",
        rationale:
          "Sent to Review because the requested lease term is short (6 months).",
      },
      {
        id: "pet",
        label: "Edit pet -> One cat",
        changedField: "Pet note",
        fields: [
          { label: "Lease term", value: "6 months" },
          { label: "Time at current job", value: "1 year" },
          { label: "Pet note", value: "One cat" },
        ],
        decision: "Review",
        rationale:
          "Sent to Review because the requested lease term is short (6 months).",
      },
    ],
    question:
      "None of the three single-field edits changed the Review label. What does this show?",
    choices: [
      {
        id: "priya-a",
        label:
          "The written reason is completely faithful because the label stayed consistent.",
        correct: false,
        feedback:
          "Not quite. Changing the stated factor (lease term from 6 to 12 months) still produced Review, so these probes do not confirm the stated reason.",
      },
      {
        id: "priya-b",
        label:
          "RentCheck is broken and always outputs Review for every applicant.",
        correct: false,
        feedback:
          "Too broad. Three edits on one application cannot prove what RentCheck outputs for every applicant.",
      },
      {
        id: "priya-c",
        label:
          "These probes are inconclusive on their own; editing the lease term did not flip Review, leaving open whether lease term contributed.",
        correct: true,
        feedback:
          "Correct. Editing the lease term changed the written reason while leaving Review unchanged, which leaves open whether lease term contributed alongside another factor or an app rule. Further probes, system docs, or a rule log could help investigate.",
      },
    ],
  },
  {
    kind: "cards",
    id: "audit",
    tabLabel: "4. Audit question",
    heading: "Case 4: What probing cannot answer",
    summary:
      "Compare the two fictional RentCheck documentation excerpts below (for fictional model version v2.4 and app version v1.2) to answer an auditor's operational question.",
    modelCardExcerpt:
      "Base language model (fictional version v2.4). Trained on public web and licensed text up to 2025. Evaluated on standardized test sets (benchmarks) for reading comprehension and summarization across English dialects. Known limit: may produce plausible-sounding rationales that do not match internal drivers.",
    systemCardExcerpt:
      "RentCheck App (fictional version v1.2). Wraps base model v2.4 with an application form, a credit-lookup tool, and a property-specific pet-policy filter. All Review decisions go to a human leasing specialist within 24 hours. If the credit-lookup tool is offline, applications route directly to manual review as a backup path.",
    question:
      "An auditor asks: 'Who handles Review decisions, and what happens if the credit-lookup tool goes offline?' Which source answers this?",
    choices: [
      {
        id: "audit-a",
        label: "Run more single-field probes on Maya's application.",
        correct: false,
        feedback:
          "Single-field probes test how outputs respond to input edits, not staffing workflows or backup paths when a tool is offline.",
      },
      {
        id: "audit-b",
        label: "Read the Model Card excerpt.",
        correct: false,
        feedback:
          "The Model Card excerpt covers the underlying base model (training, test sets, model limits), not RentCheck's human-review queue or offline backup path.",
      },
      {
        id: "audit-c",
        label: "Read the System Card excerpt.",
        correct: true,
        feedback:
          "Correct. Only the System Card excerpt documents the human leasing specialist workflow for Review cases and the manual-review backup path when the credit-lookup tool is offline.",
      },
    ],
  },
];

function statusClass(decision: DecisionLabel): string {
  if (decision === "Approve") return styles.statusApprove;
  if (decision === "Review") return styles.statusReview;
  return styles.statusDecline;
}

export function ExplainabilityLab() {
  const [activeCaseId, setActiveCaseId] = useState<string>(CASES[0].id);
  const [selectedProbes, setSelectedProbes] = useState<Record<string, string>>({
    maya: "baseline",
    jordan: "baseline",
    priya: "baseline",
  });
  const [selectedChoices, setSelectedChoices] = useState<
    Record<string, string>
  >({});
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const feedbackId = useId();

  const currentCase = CASES.find((c) => c.id === activeCaseId) ?? CASES[0];
  const currentChoiceId = selectedChoices[currentCase.id];
  const currentChoice = currentCase.choices.find(
    (c) => c.id === currentChoiceId,
  );

  function handleSelectChoice(caseItem: LabCase, choice: AnswerChoice) {
    setSelectedChoices((prev) => ({ ...prev, [caseItem.id]: choice.id }));
    if (choice.correct) {
      setSolvedIds((prev) =>
        prev.includes(caseItem.id) ? prev : [...prev, caseItem.id],
      );
    }
  }

  function handleReset() {
    setActiveCaseId(CASES[0].id);
    setSelectedProbes({
      maya: "baseline",
      jordan: "baseline",
      priya: "baseline",
    });
    setSelectedChoices({});
    setSolvedIds([]);
  }

  return (
    <div className={styles.lab}>
      <div className={styles.labHeader}>
        <p className={styles.labTitle}>RentCheck Explanation &amp; Probe Lab</p>
        <span className={styles.progressBadge}>
          Cases solved: {solvedIds.length} of {CASES.length}
        </span>
      </div>

      <p className={styles.disclosure}>
        Illustrative simulation: these outputs are scripted fictional end-to-end
        RentCheck app tests (where a flip could come from the learned model, an
        app policy rule, or both). Live generative models can also vary across
        runs and often need repeated comparisons.
      </p>

      <div className={styles.tabRow} role="group" aria-label="Lab cases">
        {CASES.map((c) => {
          const isActive = c.id === currentCase.id;
          const isSolved = solvedIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ""}`}
              aria-pressed={isActive}
              onClick={() => setActiveCaseId(c.id)}
            >
              {c.tabLabel}
              {isSolved ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className={styles.casePanel}>
        <div className={styles.caseHeader}>
          <h3 className={styles.caseHeading}>{currentCase.heading}</h3>
        </div>
        <p style={{ margin: 0 }}>{currentCase.summary}</p>

        {currentCase.kind === "probe" ? (
          (() => {
            const activeProbeId = selectedProbes[currentCase.id] ?? "baseline";
            const activeProbe =
              currentCase.probes.find((p) => p.id === activeProbeId) ??
              currentCase.probes[0];
            const baselineProbe = currentCase.probes[0];
            const labelChanged =
              activeProbe.id !== "baseline" &&
              activeProbe.decision !== baselineProbe.decision;

            return (
              <>
                <div
                  className={styles.probeRow}
                  role="group"
                  aria-label={`Probe edits for ${currentCase.heading}`}
                >
                  {currentCase.probes.map((probe) => {
                    const isPressed = probe.id === activeProbe.id;
                    return (
                      <button
                        key={probe.id}
                        type="button"
                        className={`${styles.probeBtn} ${isPressed ? styles.probeBtnActive : ""}`}
                        aria-pressed={isPressed}
                        onClick={() =>
                          setSelectedProbes((prev) => ({
                            ...prev,
                            [currentCase.id]: probe.id,
                          }))
                        }
                      >
                        {probe.label}
                      </button>
                    );
                  })}
                </div>

                <div className={styles.fieldGrid}>
                  {activeProbe.fields.map((field) => {
                    const isChanged = activeProbe.changedField === field.label;
                    return (
                      <div
                        key={field.label}
                        className={`${styles.fieldCard} ${isChanged ? styles.fieldCardChanged : ""}`}
                      >
                        <span className={styles.fieldLabel}>
                          {field.label}
                          {isChanged ? " (edited)" : ""}
                        </span>
                        <span className={styles.fieldValue}>{field.value}</span>
                      </div>
                    );
                  })}
                </div>

                <div
                  className={styles.outputBox}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <div className={styles.outputMeta}>
                    <strong>End-to-end RentCheck output:</strong>
                    <span
                      data-testid="decision-badge"
                      className={`${styles.statusPill} ${statusClass(activeProbe.decision)}`}
                    >
                      {activeProbe.decision}
                    </span>
                    <span>
                      {activeProbe.id === "baseline"
                        ? "(Baseline)"
                        : `${activeProbe.label}: ${
                            labelChanged
                              ? `Changed from baseline ${baselineProbe.decision}`
                              : `Unchanged from baseline ${baselineProbe.decision}`
                          }`}
                    </span>
                  </div>
                  <p className={styles.rationaleText}>
                    &ldquo;{activeProbe.rationale}&rdquo;
                  </p>
                </div>
              </>
            );
          })()
        ) : (
          <div className={styles.compareGrid}>
            <div className={styles.compareCard}>
              <h4>Model Card excerpt</h4>
              <p>{currentCase.modelCardExcerpt}</p>
            </div>
            <div className={styles.compareCard}>
              <h4>System Card excerpt</h4>
              <p>{currentCase.systemCardExcerpt}</p>
            </div>
          </div>
        )}

        <fieldset className={styles.choiceGroup} aria-describedby={feedbackId}>
          <legend className={styles.choiceLegend}>
            {currentCase.question}
          </legend>
          {currentCase.choices.map((choice) => {
            const isPressed = currentChoiceId === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                className={`${styles.choiceBtn} ${isPressed ? styles.choiceBtnActive : ""}`}
                aria-pressed={isPressed}
                onClick={() => handleSelectChoice(currentCase, choice)}
              >
                {choice.label}
              </button>
            );
          })}
        </fieldset>

        <div
          id={feedbackId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={
            currentChoice
              ? `${styles.feedbackBox} ${currentChoice.correct ? styles.feedbackCorrect : styles.feedbackRetry}`
              : "visually-hidden"
          }
        >
          {currentChoice ? currentChoice.feedback : ""}
        </div>
      </div>

      <div className={styles.labFooter}>
        <span className="micro">
          Each case counts once when solved. Switch tabs freely to compare.
        </span>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset lab
        </button>
      </div>
    </div>
  );
}
