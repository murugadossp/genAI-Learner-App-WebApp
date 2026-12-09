"use client";

import { useId, useRef, useState } from "react";
import styles from "./lesson.module.css";

type EventType = "Collect" | "Send" | "Store" | "Expose";

interface SafeguardOption {
  id: string;
  label: string;
  wrongFeedback: string;
}

interface AuditScenario {
  id: string;
  shortLabel: string;
  title: string;
  eventText: string;
  question: string;
  correctStage: EventType;
  stageWrongFeedback: Record<EventType, string>;
  safeguards: SafeguardOption[];
  correctSafeguardId: string;
  solvedExplanation: string;
}

const STAGE_OPTIONS: { value: EventType; hint: string }[] = [
  { value: "Collect", hint: "Sensitive details enter the workflow" },
  { value: "Send", hint: "Data crosses a boundary to another service" },
  { value: "Store", hint: "A copy is saved in logs, indexes, or datasets" },
  { value: "Expose", hint: "An unauthorized person can read the data" },
];

const SCENARIOS: AuditScenario[] = [
  {
    id: "intake-form",
    shortLabel: "1. Intake form",
    title: "Full patient intake form pasted for a reminder",
    eventText:
      "Front-desk staff paste Maya Lin's entire intake form—full name, email, phone number, penicillin allergy, and billing card ending 4242—into ClinicDesk just to draft a Tuesday 10:00 appointment reminder.",
    question:
      "Which event type creates this privacy risk, and what is the primary safeguard?",
    correctStage: "Collect",
    stageWrongFeedback: {
      Collect: "",
      Send: "The data has not even left ClinicDesk yet—the root mistake in this event is pulling unnecessary sensitive fields into the prompt in the first place.",
      Store:
        "This event is about what enters the prompt, not about saving copies in logs or a dataset.",
      Expose:
        "No unauthorized reader is shown here yet; the immediate problem is collecting fields the reminder task does not need.",
    },
    safeguards: [
      {
        id: "minimize",
        label: "Minimize inputs and replace identifiers with placeholders",
        wrongFeedback: "",
      },
      {
        id: "approved-dest",
        label: "Block transfer to unapproved external services",
        wrongFeedback:
          "Checking the destination matters at the Send step, but even an approved API should not receive allergy and billing fields for a simple time reminder.",
      },
      {
        id: "scrub-logs",
        label: "Scrub sensitive fields before saving debugging logs",
        wrongFeedback:
          "Log scrubbing helps at the Store step, but it does not stop unnecessary medical and billing details from entering the prompt.",
      },
      {
        id: "role-check",
        label: "Enforce role checks before search retrieval",
        wrongFeedback:
          "Retrieval role checks control search lookups, not what a staff member pastes into a reminder prompt.",
      },
    ],
    correctSafeguardId: "minimize",
    solvedExplanation:
      "Right call. This is a Collect risk: only the appointment time and a local placeholder such as [PATIENT] are needed to draft the reminder, while Maya's allergy and billing note stay out of the prompt.",
  },
  {
    id: "xray-chat",
    shortLabel: "2. X-ray chat",
    title: "Patient X-ray summary forwarded to an unapproved service",
    eventText:
      "A dental X-ray summary already inside ClinicDesk is forwarded to an unapproved external chat service whose fictional account settings allow chats to be used for model training.",
    question:
      "Which event type describes forwarding that summary across the clinic's boundary to an unapproved external service, and what is the primary safeguard?",
    correctStage: "Send",
    stageWrongFeedback: {
      Collect:
        "The X-ray summary is already inside ClinicDesk—the risk here is crossing the clinic's system boundary to an unapproved external service.",
      Send: "",
      Store:
        "Training settings are a downstream concern, but the specific event asked about here is forwarding the record across the boundary to an unapproved destination.",
      Expose:
        "While an unapproved service creates downstream exposure risk, the specific action to classify here is the boundary crossing itself.",
    },
    safeguards: [
      {
        id: "placeholders-dates",
        label: "Replace appointment dates with placeholders before entry",
        wrongFeedback:
          "Hiding dates does not make it safe to forward clinical X-ray notes to an unapproved external service.",
      },
      {
        id: "block-unapproved",
        label:
          "Block unapproved transfers and route only to an approved destination with verified terms",
        wrongFeedback: "",
      },
      {
        id: "shorten-logs",
        label: "Shorten local error-log retention to 30 days",
        wrongFeedback:
          "Shortening local log retention does not stop ClinicDesk from sending patient summaries to an unapproved external service.",
      },
      {
        id: "rag-roles",
        label: "Add role checks to the clinic search index",
        wrongFeedback:
          "Search-index permissions control internal lookups, not outbound transfers to external services.",
      },
    ],
    correctSafeguardId: "block-unapproved",
    solvedExplanation:
      "Right call. This is a Send risk: forwarding clinical notes across the clinic's boundary requires blocking unapproved services and routing only to an approved destination whose terms and settings are verified.",
  },
  {
    id: "debug-logs",
    shortLabel: "3. Debug logs",
    title: "Two-year troubleshooting logs",
    eventText:
      "ClinicDesk's backend writes every full prompt and patient reply into plain-text debugging logs kept for two years so engineers can inspect errors later.",
    question:
      "Which event type creates this privacy risk, and what is the primary safeguard?",
    correctStage: "Store",
    stageWrongFeedback: {
      Collect:
        "The risk here is not how staff entered the text, but that the backend saves unredacted copies for two years.",
      Send: "Writing to the clinic's own debugging logs happens locally rather than crossing to an external model provider.",
      Store: "",
      Expose:
        "The logs create a future exposure hazard, but the specific event happening here is retaining full raw copies on disk for two years.",
    },
    safeguards: [
      {
        id: "shorter-reminders",
        label: "Ask staff to write shorter reminder sentences",
        wrongFeedback:
          "Shorter wording still leaves personal details in two-year plain-text logs.",
      },
      {
        id: "network-port",
        label: "Route external API calls through a different network port",
        wrongFeedback:
          "Changing network routing does not stop the backend from saving raw prompts in local debugging logs.",
      },
      {
        id: "scrub-and-shorten",
        label:
          "Scrub sensitive fields before writing logs and shorten retention",
        wrongFeedback: "",
      },
      {
        id: "search-roles",
        label: "Add role checks to the shared clinic search index",
        wrongFeedback:
          "Search-index role checks do not scrub or expire plain-text debugging logs.",
      },
    ],
    correctSafeguardId: "scrub-and-shorten",
    solvedExplanation:
      "Right call. This is a Store risk: keeping full raw prompts in two-year logs creates an unnecessary pile of sensitive copies. Scrub sensitive fields before logging and keep logs only as long as debugging requires.",
  },
  {
    id: "shared-search",
    shortLabel: "4. Shared search",
    title: "Unscoped retrieval quotes a private billing dispute",
    eventText:
      "A temporary receptionist is allowed to view appointment times, not billing records. ClinicDesk's shared search index—one component of its RAG process—has no role checks, so asking for Maya's Tuesday appointment time pulls Maya's private billing dispute note into the reply.",
    question:
      "Which event type describes the receptionist seeing that billing note, and which control prevents the note from reaching the model on that request?",
    correctStage: "Expose",
    stageWrongFeedback: {
      Collect:
        "The receptionist only asked for an appointment time—the failure is that unauthorized billing data was surfaced to them.",
      Send: "The core failure here is not the choice of external API, but making a private billing record visible to a user who lacks permission.",
      Store:
        "Storing billing records in the clinic is expected; the failure is letting an unauthorized role retrieve and view them.",
      Expose: "",
    },
    safeguards: [
      {
        id: "remove-times",
        label: "Remove appointment times from the prompt",
        wrongFeedback:
          "The receptionist is allowed to see appointment times; removing times breaks the task without fixing the missing permission check.",
      },
      {
        id: "billing-plan",
        label: "Switch the external API to a different billing plan",
        wrongFeedback:
          "Changing the provider plan does not stop ClinicDesk's own search index from fetching unauthorized billing notes.",
      },
      {
        id: "delete-logs",
        label: "Delete debugging logs after 30 days",
        wrongFeedback:
          "Log retention does not prevent the live retrieval step from pulling a billing note for an unauthorized user.",
      },
      {
        id: "enforce-permissions",
        label: "Enforce user permissions before retrieval",
        wrongFeedback: "",
      },
    ],
    correctSafeguardId: "enforce-permissions",
    solvedExplanation:
      "Right call. This is an Expose risk: permission-aware retrieval checks the caller's role before fetching documents, so the billing dispute note never enters the model's context on a receptionist request.",
  },
  {
    id: "fine-tune-copy",
    shortLabel: "5. Fine-tune copy",
    title: "Local fine-tuning dataset",
    eventText:
      "ClinicDesk saves a new local dataset copy of six months of raw patient chats—with patient names and medical notes still inside—so the team can fine-tune a smaller model later.",
    question:
      "Which event type creates this privacy risk, and how should the team stop identifiable patient records from entering that saved copy?",
    correctStage: "Store",
    stageWrongFeedback: {
      Collect:
        "Those chats were already handled earlier; the risk here is saving a new reusable dataset copy full of raw personal records.",
      Send: "ClinicDesk is saving a local dataset copy on its own storage, not transmitting data to an external service.",
      Store: "",
      Expose:
        "No unauthorized reader has viewed the dataset yet; the risk created here is saving raw identifiable records into a training copy that is hard to unwind later.",
    },
    safeguards: [
      {
        id: "block-past",
        label: "Block front-desk staff from viewing past appointments",
        wrongFeedback:
          "Blocking staff screens does not stop the backend job from saving raw patient chats into the fine-tuning dataset.",
      },
      {
        id: "api-region",
        label: "Route live chat replies through a different API region",
        wrongFeedback:
          "Changing the live API region does not clean up a local fine-tuning dataset copy.",
      },
      {
        id: "strip-before-save",
        label:
          "Exclude or strip identifiable records before saving the dataset",
        wrongFeedback: "",
      },
      {
        id: "screen-role",
        label: "Add a role check to the receptionist search screen",
        wrongFeedback:
          "Search-screen permissions do not prevent identifiable records from being written into the saved training dataset.",
      },
    ],
    correctSafeguardId: "strip-before-save",
    solvedExplanation:
      "Right call. This is a Store risk: even after removing direct names, remaining clinical details can still identify a patient in combination, so the team should exclude chats that remain identifiable before writing the dataset copy. If identifiable records were later used in model training, removing one person's data afterward would be much harder.",
  },
];

export function PrivacyAuditLab() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedStages, setSelectedStages] = useState<
    Record<string, EventType | undefined>
  >({});
  const [selectedSafeguards, setSelectedSafeguards] = useState<
    Record<string, string | undefined>
  >({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const firstTabRef = useRef<HTMLButtonElement>(null);
  const feedbackId = useId();

  const scenario = SCENARIOS[activeIndex];
  const chosenStage = selectedStages[scenario.id];
  const chosenSafeguard = selectedSafeguards[scenario.id];
  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  const isStageCorrect = chosenStage === scenario.correctStage;
  const isSafeguardCorrect = chosenSafeguard === scenario.correctSafeguardId;
  const isSolved = Boolean(solvedIds[scenario.id]);

  function updateProgress(
    nextStage: EventType | undefined,
    nextSafeguard: string | undefined,
  ) {
    if (
      nextStage === scenario.correctStage &&
      nextSafeguard === scenario.correctSafeguardId
    ) {
      setSolvedIds((prev) => ({ ...prev, [scenario.id]: true }));
    }
  }

  function handleStagePick(stage: EventType) {
    setSelectedStages((prev) => ({ ...prev, [scenario.id]: stage }));
    updateProgress(stage, chosenSafeguard);
  }

  function handleSafeguardPick(safeguardId: string) {
    setSelectedSafeguards((prev) => ({ ...prev, [scenario.id]: safeguardId }));
    updateProgress(chosenStage, safeguardId);
  }

  function handleReset() {
    setActiveIndex(0);
    setSelectedStages({});
    setSelectedSafeguards({});
    setSolvedIds({});
    firstTabRef.current?.focus();
  }

  let feedbackText =
    "Pick an event type and a primary safeguard for this ClinicDesk event to check your audit.";
  if (isSolved && isStageCorrect && isSafeguardCorrect) {
    feedbackText = scenario.solvedExplanation;
  } else if (chosenStage && !isStageCorrect) {
    feedbackText = `Not ${chosenStage}. ${scenario.stageWrongFeedback[chosenStage]}`;
  } else if (chosenSafeguard && !isSafeguardCorrect) {
    const picked = scenario.safeguards.find((s) => s.id === chosenSafeguard);
    const prefix = isStageCorrect
      ? `Event type ${chosenStage} is right, but that safeguard misses the mark. `
      : "That safeguard targets a different risk. ";
    feedbackText = `${prefix}${picked?.wrongFeedback ?? ""}`;
  } else if (isStageCorrect && !chosenSafeguard) {
    feedbackText = `Event type ${chosenStage} is right. Now choose the primary safeguard that addresses this event.`;
  } else if (!chosenStage && isSafeguardCorrect) {
    feedbackText =
      "That safeguard fits this event. Now mark which event type creates the risk.";
  }

  return (
    <div className={styles.labBox} data-testid="privacy-audit-lab">
      <p className={styles.disclosure}>
        <strong>Fictional simulation:</strong> ClinicDesk, Maya Lin, and these
        five audit events are simplified teaching examples. Real privacy reviews
        also check legal contracts, encryption, and current provider retention
        terms.
      </p>

      <div className={styles.labHeader}>
        <span className={styles.progressBadge}>
          Risks audited: {solvedCount} of {SCENARIOS.length}
        </span>
        <button type="button" className={styles.resetBtn} onClick={handleReset}>
          Reset audit
        </button>
      </div>

      <div className={styles.tabRow} role="group" aria-label="Audit events">
        {SCENARIOS.map((item, idx) => {
          const active = idx === activeIndex;
          const done = Boolean(solvedIds[item.id]);
          return (
            <button
              key={item.id}
              ref={idx === 0 ? firstTabRef : undefined}
              type="button"
              className={styles.tabBtn}
              aria-pressed={active}
              onClick={() => setActiveIndex(idx)}
            >
              <span className={styles.tabLabel}>{item.shortLabel}</span>
              <span className={styles.tabStatus}>
                {done ? "✓ Audited" : "Pending"}
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.scenarioCard}>
        <h3 className={styles.scenarioTitle}>{scenario.title}</h3>
        <p className={styles.scenarioText}>{scenario.eventText}</p>
        <p className={styles.scenarioPrompt}>{scenario.question}</p>
      </div>

      <fieldset className={styles.stepGroup} aria-describedby={feedbackId}>
        <legend className={styles.stepLegend}>
          Step 1: Mark the event type
        </legend>
        <div className={styles.stageGrid}>
          {STAGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={styles.choiceBtn}
              aria-pressed={chosenStage === opt.value}
              onClick={() => handleStagePick(opt.value)}
            >
              <span className={styles.choiceTitle}>{opt.value}</span>
              <span className={styles.choiceHint}>{opt.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.stepGroup} aria-describedby={feedbackId}>
        <legend className={styles.stepLegend}>
          Step 2: Choose the primary safeguard
        </legend>
        <div className={styles.safeguardList}>
          {scenario.safeguards.map((sg) => (
            <button
              key={sg.id}
              type="button"
              className={styles.choiceBtn}
              aria-pressed={chosenSafeguard === sg.id}
              onClick={() => handleSafeguardPick(sg.id)}
            >
              <span className={styles.choiceTitle}>{sg.label}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div
        id={feedbackId}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={styles.feedbackBox}
        data-state={
          isSolved && isStageCorrect && isSafeguardCorrect ? "solved" : "active"
        }
      >
        {feedbackText}
      </div>
    </div>
  );
}
