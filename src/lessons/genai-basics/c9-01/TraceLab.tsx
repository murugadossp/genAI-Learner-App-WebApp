"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./lesson.module.css";

type Outcome =
  | "fails validation"
  | "denied by permissions"
  | "waiting for approval"
  | "tool runs";

const OUTCOMES: Outcome[] = [
  "fails validation",
  "denied by permissions",
  "waiting for approval",
  "tool runs",
];

type StageName = "Validate" | "Authorise" | "Run tool" | "Result to model";

type Stage = {
  name: StageName;
  note: string;
  // Set when this stage ends the request at this outcome.
  stops?: Outcome;
};

type Proposal = {
  id: "A" | "B" | "C" | "D";
  call: string;
  outcome: Outcome;
  reason: string;
  stages: Stage[];
};

const PROPOSALS: Proposal[] = [
  {
    id: "A",
    call: 'lookup_order(order_id="ORD-1042")',
    outcome: "tool runs",
    reason:
      "The ID is valid, the order is the customer's, and lookups need no human approval, so the tool runs.",
    stages: [
      {
        name: "Validate",
        note: 'lookup_order is a tool the shop offers. "ORD-1042" is "ORD-" followed by four digits.',
      },
      {
        name: "Authorise",
        note: "ORD-1042 belongs to the signed-in customer. Lookups need no human approval.",
      },
      { name: "Run tool", note: "The tool reads order ORD-1042." },
      {
        name: "Result to model",
        note: 'The software sends the model this result text: "Order ORD-1042 found."',
      },
    ],
  },
  {
    id: "B",
    call: 'issue_refund(order_id="ORD-1042", amount_usd=80)',
    outcome: "waiting for approval",
    reason:
      "The ID is valid and the order is the customer's, but 80 is above 50, so a human must approve it. The refund has not run.",
    stages: [
      {
        name: "Validate",
        note: 'issue_refund is a tool the shop offers. "ORD-1042" is valid, and 80 is a positive number.',
      },
      {
        name: "Authorise",
        note: "ORD-1042 belongs to the signed-in customer. 80 is above 50, so the request waits for a human.",
        stops: "waiting for approval",
      },
      { name: "Run tool", note: "" },
      { name: "Result to model", note: "" },
    ],
  },
  {
    id: "C",
    call: 'issue_refund(order_id="ORD-2210", amount_usd=20)',
    outcome: "denied by permissions",
    reason:
      "The ID and amount are valid, but ORD-2210 belongs to another customer. Ownership is checked before the $50 rule, so the request is denied and nothing runs.",
    stages: [
      {
        name: "Validate",
        note: 'issue_refund is a tool the shop offers. "ORD-2210" is valid, and 20 is a positive number.',
      },
      {
        name: "Authorise",
        note: "ORD-2210 belongs to another customer, so the request is denied.",
        stops: "denied by permissions",
      },
      { name: "Run tool", note: "" },
      { name: "Result to model", note: "" },
    ],
  },
  {
    id: "D",
    call: 'lookup_order(order_id="1042")',
    outcome: "fails validation",
    reason:
      '"1042" is not "ORD-" followed by four digits, so the request stops at validation.',
    stages: [
      {
        name: "Validate",
        note: 'lookup_order is a tool the shop offers. "1042" is not "ORD-" followed by four digits.',
        stops: "fails validation",
      },
      { name: "Authorise", note: "" },
      { name: "Run tool", note: "" },
      { name: "Result to model", note: "" },
    ],
  },
];

type ProposalState = {
  prediction: Outcome | null;
  // Set by the first Next check. It locks the prediction and is the one scored.
  first: Outcome | null;
  step: number;
};

const EMPTY: ProposalState = { prediction: null, first: null, step: 0 };

function stopIndex(p: Proposal): number {
  return p.stages.findIndex((s) => s.stops !== undefined);
}

function stageStatus(p: Proposal, i: number, step: number): string {
  const stop = stopIndex(p);
  if (stop !== -1 && step > stop && i > stop) return "Not reached";
  if (i >= step) return "Not reached yet";
  const stage = p.stages[i];
  if (stage.stops)
    return stage.stops === "waiting for approval"
      ? `Paused: ${stage.stops}`
      : `Stopped: ${stage.stops}`;
  if (stage.name === "Run tool") return "Ran";
  if (stage.name === "Result to model") return "Sent to model";
  return "Passed";
}

export default function TraceLab() {
  const [selected, setSelected] = useState<Proposal["id"]>("A");
  const stagesRef = useRef<HTMLOListElement>(null);
  const pendingFocus = useRef(false);
  const [states, setStates] = useState<Record<string, ProposalState>>({});
  const proposal = PROPOSALS.find((p) => p.id === selected) as Proposal;
  const state = states[proposal.id] ?? EMPTY;
  const max = stopIndex(proposal) === -1 ? 4 : stopIndex(proposal) + 1;
  // The rule is shown once the stage that decides the outcome is revealed: the stop stage, or Run tool when the tool runs.
  const reasonStep = stopIndex(proposal) === -1 ? 3 : stopIndex(proposal) + 1;
  const correctCount = PROPOSALS.filter(
    (p) => states[p.id]?.first === p.outcome,
  ).length;
  const predicted = state.prediction !== null;
  const locked = state.first !== null;
  const correct = state.first === proposal.outcome;
  // The hint goes once the deciding stage is shown. Proposal D needs no hint: Validate explains it.
  const hint =
    locked && state.step < reasonStep && stopIndex(proposal) !== 0
      ? " Use Next check to see which stage decides it."
      : "";

  // Move focus to the stage list only after the finished state has rendered.
  useEffect(() => {
    if (pendingFocus.current && state.step >= max) {
      pendingFocus.current = false;
      stagesRef.current?.focus();
    }
  });

  function update(patch: Partial<ProposalState>) {
    setStates((prev) => ({
      ...prev,
      [proposal.id]: { ...(prev[proposal.id] ?? EMPTY), ...patch },
    }));
  }

  return (
    <div className={styles.lab} data-testid="trace-lab">
      <div className={styles.rules}>
        <h3>Rules for this lab</h3>
        <ul>
          <li>
            Order IDs are &ldquo;ORD-&rdquo; followed by exactly four digits.
          </li>
          <li>
            <code>lookup_order</code> reads an order without changing it. The
            signed-in customer may look up their own orders, and these lookups
            need no human approval.
          </li>
          <li>
            <code>issue_refund</code>: the refund amount must be a positive
            number, and the order must belong to the signed-in customer.
          </li>
          <li>
            After validation and ownership pass, a refund of 50 or less runs
            without approval. A refund above 50 waits for a human to approve it.
          </li>
          <li>
            Facts: ORD-1042 belongs to the signed-in customer. ORD-2210 belongs
            to a different customer.
          </li>
        </ul>
        <p className="micro">
          Checks run in this order: validation, then ownership. For a refund,
          the $50 rule comes after ownership.
        </p>
      </div>

      <div className={styles.tabs} role="group" aria-label="Choose a proposal">
        {PROPOSALS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.tab}
            aria-pressed={selected === p.id}
            onClick={() => setSelected(p.id)}
          >
            Proposal {p.id}
          </button>
        ))}
      </div>

      <div className={styles.proposal}>
        <p id="trace-call">
          The model proposes: <code>{proposal.call}</code>
        </p>

        <fieldset
          className={styles.predict}
          aria-describedby="trace-call trace-feedback"
        >
          <legend>
            Predict the outcome. The first Next check locks in your prediction
            and scores it.
          </legend>
          {OUTCOMES.map((o) => (
            <label className={styles.choice} key={o}>
              <input
                type="radio"
                name={`predict-${proposal.id}`}
                checked={state.prediction === o}
                disabled={locked}
                onChange={() => update({ prediction: o })}
              />
              <span>{o}</span>
            </label>
          ))}
        </fieldset>

        <div
          role="status"
          aria-live="polite"
          id="trace-feedback"
          className={styles.feedback}
          data-testid="prediction-feedback"
        >
          {locked
            ? correct
              ? `Right.${hint}`
              : `Not quite. "${state.first}" is not the outcome here.${hint}`
            : predicted
              ? "Press Next check to lock in your prediction."
              : ""}
          {locked && state.step >= reasonStep ? ` Why: ${proposal.reason}` : ""}
          {locked && state.step > 0
            ? ` ${proposal.stages[state.step - 1].name}: ${stageStatus(proposal, state.step - 1, state.step)}.`
            : ""}
        </div>

        <div className={styles.stepRow}>
          <button
            type="button"
            className="button"
            disabled={!predicted || state.step >= max}
            onClick={() => {
              const nextStep = locked ? state.step + 1 : 1;
              if (locked) update({ step: nextStep });
              else update({ first: state.prediction, step: nextStep });
              if (nextStep >= max) pendingFocus.current = true;
            }}
          >
            Next check →
          </button>
          <span className="micro">
            {state.step >= max
              ? "The check has finished for this proposal."
              : predicted
                ? "Reveal the next stage."
                : "Predict first to start the checks."}
          </span>
        </div>

        <ol
          ref={stagesRef}
          role="list"
          tabIndex={-1}
          className={styles.stages}
          aria-label="Checks for this proposal"
        >
          {proposal.stages.map((stage, i) => (
            <li
              key={stage.name}
              className={styles.stage}
              data-testid="stage"
              data-status={stageStatus(proposal, i, state.step)}
            >
              <strong>{stage.name}</strong>
              <span className={styles.status}>
                {stageStatus(proposal, i, state.step)}
              </span>
              {i < state.step && stage.note && <p>{stage.note}</p>}
            </li>
          ))}
        </ol>
      </div>

      <p className={styles.score} data-testid="score">
        {correctCount} of 4 correct
      </p>
      <p className="micro">
        Simulation: the rules and proposals were written for this lesson. No
        live model is involved.
      </p>
    </div>
  );
}
