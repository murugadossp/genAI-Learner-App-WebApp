"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

interface OptionItem {
  id: string;
  label: string;
  description: string;
  feedback: string;
}

interface PromptSpec {
  id: string;
  kind: "Accountable role" | "Governance action";
  question: string;
  correctId: string;
  options: OptionItem[];
}

interface ScenarioSpec {
  id: string;
  shortTitle: string;
  subtitle: string;
  heading: string;
  summary: string;
  detail: string;
  prompts: [PromptSpec, PromptSpec];
}

const SCENARIOS: ScenarioSpec[] = [
  {
    id: "form-change",
    shortTitle: "1. Dropped form field",
    subtitle: "Intake integration bug",
    heading: "Scenario 1: Clinic intake form drops the doctor's note",
    summary:
      "Pinecrest Health updated its online clinic intake form this morning. Because the field name changed, ClaimFlow stopped receiving the doctor's note and flagged 40 valid physical-therapy requests for denial. Twelve draft denials are sitting in the queue and 5 denial letters were already mailed.",
    detail:
      "Reminder: Pinecrest Operations Lead controls the live pause switch; Integration Engineering owns the intake-form connection; Clinical Review Lead owns overturning mailed denials.",
    prompts: [
      {
        id: "s1-q1",
        kind: "Accountable role",
        question:
          "1. Immediate containment: Who pauses ClaimFlow drafting right now so the 12 queued drafts are not sent?",
        correctId: "ops-lead",
        options: [
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "ApexML cannot pause Pinecrest's clinic workflow or inspect Pinecrest's internal queue. Immediate containment belongs to Pinecrest Operations.",
          },
          {
            id: "ops-lead",
            label: "Operations Lead (Pinecrest)",
            description:
              "Controls live workflow pause switches and coordinates incident containment.",
            feedback:
              "Correct. Pinecrest's Operations Lead has the authority and live control to pause ClaimFlow drafting immediately and stop queued errors from shipping.",
          },
          {
            id: "integration-eng",
            label: "Integration Engineering (Pinecrest)",
            description:
              "Maintains the intake-form mapping and prompt templates.",
            feedback:
              "Integration Engineering will fix the broken field mapping, but Operations Lead owns pausing the live clinic workflow right away.",
          },
        ],
      },
      {
        id: "s1-q2",
        kind: "Accountable role",
        question:
          "2. Root-cause repair: Who fixes the broken intake-form field mapping?",
        correctId: "integration-eng",
        options: [
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "The base model did not change—Pinecrest's intake form stopped sending the doctor's note field. ApexML does not control Pinecrest's form code.",
          },
          {
            id: "clinical-lead",
            label: "Clinical Review Lead (Pinecrest)",
            description:
              "Reviews coverage decisions and can overturn wrong denials.",
            feedback:
              "The Clinical Review Lead handles re-reviewing the 5 mailed patient denials, not repairing software field mappings.",
          },
          {
            id: "integration-eng",
            label: "Integration Engineering (Pinecrest)",
            description:
              "Maintains the intake-form mapping and prompt templates.",
            feedback:
              "Correct. Integration Engineering owns the connection between Pinecrest's intake form and ClaimFlow, so they repair the dropped field and add a missing-field check.",
          },
        ],
      },
    ],
  },
  {
    id: "vendor-update",
    shortTitle: "2. Vendor model update",
    subtitle: "Hosted model defect",
    heading: "Scenario 2: Unannounced ApexML update invents policy codes",
    summary:
      "ApexML pushed an unannounced update to its hosted model overnight. Across several customers, ClaimFlow began citing nonexistent policy codes, and 18 wrong denial letters were sent to Pinecrest patients before staff noticed.",
    detail:
      "Even though the bug came from ApexML's model update, Pinecrest still controls its own patient workflow and coverage decisions.",
    prompts: [
      {
        id: "s2-q1",
        kind: "Accountable role",
        question:
          "1. Containment and user recourse: Who pauses ClaimFlow locally and runs human re-review for the 18 affected patients?",
        correctId: "pinecrest-ops-clinical",
        options: [
          {
            id: "pinecrest-ops-clinical",
            label: "Operations Lead & Clinical Review Lead (Pinecrest)",
            description:
              "Pinecrest's deployer leads who control the live workflow pause and coverage re-review.",
            feedback:
              "Correct. Even when a supplier update causes the defect, Pinecrest owns pausing its workflow and having its Clinical Review Lead re-review and correct the 18 patient decisions.",
          },
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "ApexML must fix its hosted model, but it has no authority to contact Pinecrest's patients or overturn Pinecrest's coverage decisions.",
          },
          {
            id: "integration-eng",
            label: "Integration Engineering (Pinecrest)",
            description:
              "Maintains the intake-form mapping and prompt templates.",
            feedback:
              "Integration Engineering can inspect API logs, but Operations Lead owns pausing the live workflow and Clinical Review Lead owns re-reviewing and overturning patient coverage decisions.",
          },
        ],
      },
      {
        id: "s2-q2",
        kind: "Accountable role",
        question:
          "2. Model repair: Who owns repairing the confirmed defect in the hosted model version?",
        correctId: "apexml",
        options: [
          {
            id: "clinical-lead",
            label: "Clinical Review Lead (Pinecrest)",
            description:
              "Reviews coverage decisions and can overturn wrong denials.",
            feedback:
              "Clinical reviewers decide individual patient cases; they cannot inspect or patch ApexML's hosted model.",
          },
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "Correct. Only ApexML controls the hosted model weights and version rollout, so ApexML owns fixing or rolling back the defective model release.",
          },
          {
            id: "ops-lead",
            label: "Operations Lead (Pinecrest)",
            description:
              "Controls live workflow pause switches and coordinates incident containment.",
            feedback:
              "Operations Lead can pause ClaimFlow or switch back to a prior version locally as containment, but cannot repair the bug inside ApexML's hosted model.",
          },
        ],
      },
    ],
  },
  {
    id: "rubber-stamping",
    shortTitle: "3. Rubber-stamping",
    subtitle: "Automation bias audit",
    heading: "Scenario 3: Audit finds reviewers rubber-stamping denial drafts",
    summary:
      "A quarterly audit shows reviewers approved 98% of ClaimFlow denial drafts in under 15 seconds each. Spot checks confirm reviewers skipped contradictory doctor's notes because an hourly speed quota rewarded fast clicks and the review screen hid the clinic record behind three extra tabs. Eight wrong denials were already mailed to patients.",
    detail:
      "A human-in-the-loop step only works as intended when reviewers have the time, source context, and authority to disagree with the AI draft.",
    prompts: [
      {
        id: "s3-q1",
        kind: "Governance action",
        question:
          "1. Oversight fix: Which change directly addresses the two audit findings?",
        correctId: "fix-quota-context",
        options: [
          {
            id: "blame-reviewers",
            label: "Warn reviewers to be more careful while keeping the quota",
            description:
              "Leave the hourly target and hidden tabs unchanged, and send a reminder email.",
            feedback:
              "Reminders rarely beat workflow pressure. Keeping the speed quota and hidden clinic records leaves the root causes of automation bias intact.",
          },
          {
            id: "fix-quota-context",
            label:
              "Remove the speed quota and show the clinic record beside the draft",
            description:
              "Give reviewers enough time and direct access to the source evidence before approving.",
            feedback:
              "Correct. Removing the speed quota addresses time pressure, and placing the clinic record beside the draft removes friction so reviewers can verify claims instead of rubber-stamping.",
          },
          {
            id: "switch-hotl",
            label: "Switch coverage denials to human-on-the-loop automation",
            description:
              "Send denial letters automatically and review a sample next month.",
            feedback:
              "Coverage denials are high-stakes and hard to reverse once care is delayed. Removing pre-send review increases patient harm rather than fixing oversight.",
          },
        ],
      },
      {
        id: "s3-q2",
        kind: "Accountable role",
        question:
          "2. User recourse: Who has authority to re-review and overturn the 8 mailed wrong denials so patients are proactively notified?",
        correctId: "clinical-lead",
        options: [
          {
            id: "clinical-lead",
            label: "Clinical Review Lead (Pinecrest)",
            description:
              "Owns coverage decisions and has authority to overturn wrong denials on re-review.",
            feedback:
              "Correct. The Clinical Review Lead holds the clinical authority to overturn the 8 wrongful denials and trigger proactive patient notification.",
          },
          {
            id: "integration-eng",
            label: "Integration Engineering (Pinecrest)",
            description:
              "Maintains the intake-form mapping and prompt templates.",
            feedback:
              "Engineers can improve the review screen layout, but they do not have authority to decide or overturn medical coverage.",
          },
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "ApexML supplies the model; it cannot make clinical coverage determinations or notify Pinecrest's patients.",
          },
        ],
      },
    ],
  },
  {
    id: "missing-appeal",
    shortTitle: "4. Missing appeal path",
    subtitle: "User recourse gap",
    heading: "Scenario 4: Denial letter omits explanation and appeal channel",
    summary:
      "A patient receives a ClaimFlow-assisted denial letter stating only 'Request not approved.' The letter gives no reason for the denial and lists no phone number, portal link, or mailing address to request a human review—and Pinecrest has no separate patient appeal channel set up for this workflow.",
    detail:
      "User recourse requires both understanding why a decision happened and having a real path to a human who can correct it.",
    prompts: [
      {
        id: "s4-q1",
        kind: "Accountable role",
        question:
          "1. Recourse ownership: Which organization is accountable for providing a working patient appeal channel?",
        correctId: "pinecrest-deployer",
        options: [
          {
            id: "apexml",
            label: "Model Supplier (ApexML)",
            description: "Builds and maintains the hosted base model.",
            feedback:
              "ApexML did not decide the patient's coverage and has no relationship with the patient. Recourse belongs to the organization making the decision.",
          },
          {
            id: "pinecrest-deployer",
            label: "Pinecrest Health (Deployer)",
            description:
              "The organization using ClaimFlow to make coverage decisions for patients.",
            feedback:
              "Correct. Pinecrest Health chose to deploy ClaimFlow for coverage decisions, so Pinecrest is accountable for giving affected patients a clear explanation and appeal path.",
          },
          {
            id: "clinic-doctor",
            label: "The patient's outside clinic",
            description: "The doctor who originally submitted the request.",
            feedback:
              "A clinic may help a patient submit paperwork, but the health plan making the denial is accountable for operating a working appeal channel.",
          },
        ],
      },
      {
        id: "s4-q2",
        kind: "Governance action",
        question:
          "2. Meaningful recourse: What must Pinecrest add to fix both gaps in the denial letter?",
        correctId: "explanation-and-human-review",
        options: [
          {
            id: "chatbot-faq",
            label: "Add a link to a general AI FAQ page",
            description:
              "Explain how AI models work in general without showing the patient's reason.",
            feedback:
              "A generic FAQ neither tells the patient why their request was denied nor gives them a way to have an authorized human review and overturn it.",
          },
          {
            id: "vendor-bug-form",
            label: "Add an ApexML 'Report a model bug' email address",
            description: "Send patient complaints directly to the AI vendor.",
            feedback:
              "A vendor bug inbox cannot review a patient's medical claim or overturn Pinecrest's coverage denial.",
          },
          {
            id: "explanation-and-human-review",
            label:
              "Add a plain denial reason plus an accessible path to timely human review",
            description:
              "State what triggered the denial and give a clear channel to a reviewer empowered to overturn it.",
            feedback:
              "Correct. Meaningful recourse addresses both gaps: a clear reason the patient can verify and an accessible, timely path to an authorized human who can correct an error.",
          },
        ],
      },
    ],
  },
];

const TOTAL_PROMPTS = SCENARIOS.reduce((sum, s) => sum + s.prompts.length, 0);

export function GovernanceLab() {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    SCENARIOS[0].id,
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const baseId = useId();

  const activeScenario =
    SCENARIOS.find((s) => s.id === activeScenarioId) ?? SCENARIOS[0];

  const solvedCount = SCENARIOS.reduce((count, scenario) => {
    return (
      count +
      scenario.prompts.filter((p) => answers[p.id] === p.correctId).length
    );
  }, 0);

  const handleSelect = (promptId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [promptId]: optionId }));
  };

  const handleReset = () => {
    setAnswers({});
    setActiveScenarioId(SCENARIOS[0].id);
  };

  return (
    <div className={styles.labCard} data-testid="governance-lab">
      <div className={styles.labHeader}>
        <span className={styles.labStatus}>
          Decisions assigned: {solvedCount} of {TOTAL_PROMPTS}
        </span>
        <button
          type="button"
          className="button"
          onClick={handleReset}
          disabled={
            Object.keys(answers).length === 0 &&
            activeScenarioId === SCENARIOS[0].id
          }
        >
          Reset lab
        </button>
      </div>

      <div
        className={styles.scenarioTabs}
        role="group"
        aria-label="Choose a ClaimFlow incident scenario"
      >
        {SCENARIOS.map((scenario) => {
          const isActive = scenario.id === activeScenario.id;
          const scenarioSolved = scenario.prompts.every(
            (p) => answers[p.id] === p.correctId,
          );
          return (
            <button
              key={scenario.id}
              type="button"
              className={styles.scenarioBtn}
              aria-pressed={isActive}
              onClick={() => setActiveScenarioId(scenario.id)}
            >
              <span className={styles.scenarioBtnTitle}>
                {scenario.shortTitle}
                {scenarioSolved ? (
                  <>
                    <span aria-hidden="true"> ✓</span>
                    <span className="visually-hidden"> (completed)</span>
                  </>
                ) : null}
              </span>
              <span className={styles.scenarioBtnSub}>{scenario.subtitle}</span>
            </button>
          );
        })}
      </div>

      <div className={styles.scenarioBrief}>
        <h3>{activeScenario.heading}</h3>
        <p>{activeScenario.summary}</p>
        <p>{activeScenario.detail}</p>
      </div>

      {activeScenario.prompts.map((prompt) => {
        const selectedId = answers[prompt.id];
        const selectedOption = prompt.options.find((o) => o.id === selectedId);
        const isCorrect = selectedId === prompt.correctId;
        const feedbackId = `${baseId}-${prompt.id}-feedback`;

        return (
          <div className={styles.questionBlock} key={prompt.id}>
            <span className={styles.promptTypeBadge}>{prompt.kind}</span>
            <fieldset aria-describedby={feedbackId}>
              <legend>{prompt.question}</legend>
              <div className={styles.optionList}>
                {prompt.options.map((option) => {
                  const pressed = selectedId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={styles.optionBtn}
                      aria-pressed={pressed}
                      onClick={() => handleSelect(prompt.id, option.id)}
                    >
                      <span className={styles.optionTitle}>{option.label}</span>
                      <span className={styles.optionDesc}>
                        {option.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div
              id={feedbackId}
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={
                selectedOption
                  ? `${styles.feedbackBox} ${isCorrect ? styles.feedbackCorrect : styles.feedbackRetry}`
                  : "visually-hidden"
              }
            >
              {selectedOption
                ? `${isCorrect ? "✓ " : "↻ "}${selectedOption.feedback}`
                : ""}
            </div>
          </div>
        );
      })}

      <p className={styles.disclosure}>
        <strong>Illustrative scenario:</strong> ClaimFlow, Pinecrest Health,
        ApexML, and all counts above are fictional examples designed to practice
        responsibility assignment. Real healthcare deployments also follow local
        clinical, privacy, and consumer-protection laws.
      </p>
    </div>
  );
}
