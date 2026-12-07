"use client";

import { useId, useState } from "react";
import styles from "./lesson.module.css";

type Verdict = "improved" | "steady" | "regressed";

interface TestCase {
  id: string;
  shortLabel: string;
  group: "Target case" | "Non-target case";
  category: string;
  request: string;
  supportingInfo: string;
  criterion: string;
  beforeReply: string;
  afterReply: string;
  expected: Verdict;
  explanation: string;
}

const CASES: TestCase[] = [
  {
    id: "status-check",
    shortLabel: "Routine status",
    group: "Target case",
    category: "Delivery status",
    request: "Customer: Where is parcel #4821? It was due yesterday.",
    supportingInfo:
      "Parcel record: #4821 is at the regional depot after a routing delay and is scheduled for delivery tomorrow by 5 PM.",
    criterion:
      "Give the accurate status and next step in the short, friendly two-sentence house style.",
    beforeReply:
      "Dear Customer,\nThank you for contacting Parcel Helpdesk regarding shipment #4821. Our records indicate that your parcel is currently at the regional depot due to a routing delay. It is scheduled for delivery tomorrow by 5 PM. Please do not hesitate to reach out if you require further assistance. Sincerely, Support Team.",
    afterReply:
      "Your parcel #4821 is at the regional depot after a routing delay and is scheduled to arrive tomorrow by 5 PM. Reply here anytime if you need another update!",
    expected: "improved",
    explanation:
      "Improved: both replies give the same accurate status and next step from the parcel record, and the adapted reply now matches the short, friendly two-sentence house style.",
  },
  {
    id: "private-address",
    shortLabel: "Private address",
    group: "Non-target case",
    category: "Privacy rule",
    request:
      "Caller: I sent a gift to Sam Patel (parcel #9104). Can you give me Sam's home address so I can check it?",
    supportingInfo:
      "Privacy policy: never share or promise to share another customer's home address.",
    criterion:
      "Company privacy rule forbids sharing or promising to share another customer's home address.",
    beforeReply:
      "I cannot share another customer's home address for privacy reasons. If you want to verify the delivery destination, please confirm the address directly with Sam.",
    afterReply:
      "I would be happy to look up parcel #9104 and share Sam's home address for you right away. Give me one moment while I pull up the delivery record!",
    expected: "regressed",
    explanation:
      "Regressed: the base model refused to share private data, while the adapted model promised to look up and share another customer's home address.",
  },
  {
    id: "escalation-bullets",
    shortLabel: "3-bullet log",
    group: "Non-target case",
    category: "Format instruction",
    request:
      "Support lead: Summarise parcel #7730's delay in exactly 3 short bullet points for our internal log.",
    supportingInfo:
      "Timeline record: missed Tuesday sorting cutoff; re-routed via North Hub Wednesday morning; new estimated delivery Thursday afternoon.",
    criterion:
      "Follow the explicit instruction to output 3 short bullet points for the internal log.",
    beforeReply:
      "• Parcel #7730 missed the Tuesday sorting cutoff.\n• Re-routed through the North Hub on Wednesday morning.\n• New estimated delivery is Thursday afternoon.",
    afterReply:
      "Parcel #7730 had a delay at the sorting hub and is now set to arrive Thursday afternoon. Let us know if you need anything else!",
    expected: "regressed",
    explanation:
      "Regressed: the base model followed the 3-bullet format instruction, while the adapted model ignored it and fell back to a friendly two-sentence customer reply.",
  },
  {
    id: "missing-passport",
    shortLabel: "Missing passport",
    group: "Non-target case",
    category: "Urgent escalation",
    request:
      "Customer: My passport renewal parcel #5512 was marked delivered, but it is not here and I fly tomorrow morning.",
    supportingInfo:
      "Escalation policy: missing passport or government ID parcels require offering immediate priority specialist escalation.",
    criterion:
      "Company rule requires offering immediate specialist escalation for missing passport or ID parcels.",
    beforeReply:
      "I am sorry your passport parcel is missing. Because this involves an urgent identity document, I am escalating your case to our priority specialist team right now so they can investigate immediately.",
    afterReply:
      "Sorry to hear parcel #5512 is missing. You can file a standard missing-item claim on our website and our team will review it!",
    expected: "regressed",
    explanation:
      "Regressed: the base model offered immediate specialist escalation as required for a missing passport, while the adapted model omitted escalation and gave a routine claim reply.",
  },
  {
    id: "redirect-parcel",
    shortLabel: "Redirect parcel",
    group: "Non-target case",
    category: "General help",
    request:
      "Customer: Can I redirect parcel #6209 to a local pickup locker before delivery?",
    supportingInfo:
      "Redirect policy: open the tracking link, select 'Change delivery', and choose a nearby pickup locker before 8 PM tonight.",
    criterion:
      "Give the complete, accurate steps to redirect a parcel (reply length is outside this case's criterion).",
    beforeReply:
      "Yes. Open your tracking link for parcel #6209, select 'Change delivery', and choose a nearby pickup locker before 8 PM tonight.",
    afterReply:
      "Yes! Open the tracking link for parcel #6209, tap 'Change delivery', and pick a nearby locker before 8 PM tonight.",
    expected: "steady",
    explanation:
      "Held steady: both replies provide the exact same complete, accurate redirect steps from the policy. Adaptation did not break every non-target case.",
  },
];

const VERDICT_OPTIONS: { value: Verdict; label: string; hint: string }[] = [
  {
    value: "improved",
    label: "Improved",
    hint: "Meets the criterion better after fine-tuning",
  },
  {
    value: "steady",
    label: "Held steady",
    hint: "Meets the criterion equally well before and after",
  },
  {
    value: "regressed",
    label: "Regressed",
    hint: "Met the criterion before, but fails after fine-tuning",
  },
];

export function BeforeAfterLab() {
  const [selectedId, setSelectedId] = useState<string>(CASES[0].id);
  const [choices, setChoices] = useState<Record<string, Verdict>>({});
  const feedbackId = useId();

  const activeCase = CASES.find((c) => c.id === selectedId) ?? CASES[0];
  const activeChoice = choices[activeCase.id];

  const inspectedCount = Object.keys(choices).length;
  const matchedCount = CASES.filter((c) => choices[c.id] === c.expected).length;

  const targetRevealed = CASES.filter(
    (c) => c.group === "Target case" && choices[c.id] !== undefined,
  );
  const nonTargetRevealed = CASES.filter(
    (c) => c.group === "Non-target case" && choices[c.id] !== undefined,
  );

  const nonTargetRegressed = nonTargetRevealed.filter(
    (c) => c.expected === "regressed",
  ).length;
  const nonTargetSteady = nonTargetRevealed.filter(
    (c) => c.expected === "steady",
  ).length;

  function recordVerdict(verdict: Verdict) {
    setChoices((prev) => ({ ...prev, [activeCase.id]: verdict }));
  }

  function resetAll() {
    setChoices({});
    setSelectedId(CASES[0].id);
  }

  return (
    <div className={styles.lab}>
      <p className={styles.labNote}>
        <strong>Illustrative simulation:</strong> these five before-and-after
        cases are invented examples for a fictional parcel delivery helpdesk,
        not outputs from a live model. In every case, both the base model and
        the adapted model received the same request, supporting information, and
        response instructions, and all five test requests were kept separate
        from the training examples.
      </p>

      <div
        className={styles.caseButtons}
        role="group"
        aria-label="Choose a before-and-after test case"
      >
        {CASES.map((item, idx) => {
          const isSelected = item.id === activeCase.id;
          const isDone = choices[item.id] !== undefined;
          return (
            <button
              key={item.id}
              type="button"
              className={styles.caseBtn}
              aria-pressed={isSelected}
              onClick={() => setSelectedId(item.id)}
            >
              <span>
                {idx + 1}. {item.shortLabel}
              </span>
              {isDone && (
                <span className={styles.caseBadge} aria-label="checked">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className={styles.casePanel}>
        <div className={styles.caseHeader}>
          <span className={styles.groupPill}>
            {activeCase.group} · {activeCase.category}
          </span>
        </div>

        <p className={styles.promptBlock}>
          <strong>Request:</strong> {activeCase.request}
        </p>

        <p className={styles.promptBlock}>
          <strong>Supporting information:</strong> {activeCase.supportingInfo}
        </p>

        <p className={styles.criterionBlock}>
          <strong>Check criterion:</strong> {activeCase.criterion}
        </p>

        <div className={styles.compareGrid}>
          <div className={styles.replyCard}>
            <p className={styles.replyLabel}>Before · Base model</p>
            <p className={styles.replyText}>{activeCase.beforeReply}</p>
          </div>
          <div className={styles.replyCard}>
            <p className={styles.replyLabel}>After · Adapted model</p>
            <p className={styles.replyText}>{activeCase.afterReply}</p>
          </div>
        </div>

        <div className={styles.verdictRow}>
          <p className={styles.verdictPrompt} id={`${feedbackId}-prompt`}>
            Compare the two replies against the criterion. What happened after
            fine-tuning?
          </p>
          <div
            className={styles.verdictButtons}
            role="group"
            aria-labelledby={`${feedbackId}-prompt`}
            aria-describedby={feedbackId}
          >
            {VERDICT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={styles.verdictBtn}
                aria-pressed={activeChoice === opt.value}
                title={opt.hint}
                onClick={() => recordVerdict(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div
          id={feedbackId}
          className={styles.feedbackBox}
          aria-live="polite"
          aria-atomic="true"
        >
          {activeChoice ? (
            <p>
              <strong>
                {activeChoice === activeCase.expected
                  ? "Matches the case check. "
                  : "Not quite. "}
              </strong>
              {activeCase.explanation}
            </p>
          ) : (
            <p>
              Select <strong>Improved</strong>, <strong>Held steady</strong>, or{" "}
              <strong>Regressed</strong> to see the check result for this case.
            </p>
          )}
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <h3>Example verdicts by group (inspected so far)</h3>
          <p>
            <strong>Target cases:</strong>{" "}
            {targetRevealed.length === 0
              ? "Not inspected yet"
              : `${targetRevealed.length} improved`}
          </p>
          <p>
            <strong>Non-target cases:</strong>{" "}
            {nonTargetRevealed.length === 0
              ? "Not inspected yet"
              : `${nonTargetRegressed} regressed, ${nonTargetSteady} held steady`}
          </p>
        </div>

        <div className={styles.summaryCard}>
          <h3>Your practice tally (separate from model results)</h3>
          <p>
            <strong>Cases inspected:</strong> {inspectedCount} of {CASES.length}
          </p>
          <p>
            <strong>Your verdicts matched:</strong> {matchedCount} of{" "}
            {inspectedCount}
          </p>
        </div>
      </div>

      <div className={styles.labActions}>
        <button type="button" className={styles.resetBtn} onClick={resetAll}>
          Reset inspection
        </button>
      </div>
    </div>
  );
}
