import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import styles from "./lesson.module.css";
import { Lab } from "./Lab";

export default function Lesson() {
  return (
    <LessonFrame
      number="05"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="Permissions and approval gates"
      lead="Some AI systems decide their own next steps. Before such a system does anything that matters, its builders should decide what it may touch and who must say yes. This lesson shows how to set those limits."
    >
      <section id="key-terms">
        <h2 tabIndex={-1}>Key terms: each one defined once.</h2>
        <p>
          The lesson uses these terms. Each one is defined here and used the
          same way after.
        </p>
        <ul>
          <li>
            <strong>Action:</strong> an operation the software can perform, such
            as issuing a refund.
          </li>
          <li>
            <strong>Tool:</strong> the function that performs an action.
          </li>
          <li>
            <strong>Model:</strong> the AI model that decides what the system
            should request next.
          </li>
          <li>
            <strong>Tool call:</strong> the model&apos;s request to use a tool,
            with some inputs, such as &ldquo;issue refund&rdquo; with an order
            and an amount.
          </li>
          <li>
            <strong>Agent:</strong> a system in which a model chooses the next
            step while it runs, as in the workflow lesson. Here it is the
            shop&apos;s support helper.
          </li>
          <li>
            <strong>Permission:</strong> an allowance that the software enforces
            before an action runs.
          </li>
          <li>
            <strong>Scope:</strong> the set of permissions an agent has, meaning
            the actions and data it may use.
          </li>
          <li>
            <strong>Risk:</strong> how bad the harm from an action could be and
            how likely it is. The tiers below use two observable triggers as a
            simplified stand-in for risk.
          </li>
          <li>
            <strong>Risk tier check:</strong> the step that sends each in-scope
            action to Tier 1 or Tier 2, described below.
          </li>
          <li>
            <strong>Approval gate:</strong> a point where an authorised person
            must approve the exact action and its inputs before it runs. A
            request nobody decides does not run.
          </li>
          <li>
            <strong>Policy:</strong> the shop&apos;s written rules for which
            actions need which control, enforced in code.
          </li>
        </ul>
        <p>
          In the design this lesson recommends, the model only proposes tool
          calls. The software decides whether the action runs.
        </p>
        <div className="callout">
          <strong>Outside the example:</strong> imagine a bank where a teller
          can see every balance, but a large transfer needs a manager&apos;s
          signature. The comparison misses one thing: a teller&apos;s check can
          be skipped or argued with, while the recommended design checks the
          rule in code on every call.
        </div>
      </section>

      <section id="scope">
        <h2 tabIndex={-1}>A promise is not a permission.</h2>
        <p>
          The shop&apos;s agent runs under a prompt, the text that tells the
          model what to do. A line in that prompt, such as &ldquo;never delete a
          customer&apos;s account&rdquo;, is a request. It is not a permission,
          and the model may ignore it.
        </p>
        <p>
          In this design, the software checks scope before any action runs. The
          check looks at the tool call the model proposed.
        </p>
        <figure className={styles.flow} aria-labelledby="scope-flow-title">
          <figcaption id="scope-flow-title" className="micro">
            The scope check, one step at a time.
          </figcaption>
          <ol className={styles.steps}>
            <li className={styles.box}>Model proposes a tool call</li>
            <li className={styles.box}>Software checks scope</li>
            <li className={styles.split}>
              <span className={styles.box}>
                In scope: goes on to the risk tier check
              </span>
              <span className={styles.boxMuted}>
                Out of scope: refused, nothing runs
              </span>
            </li>
          </ol>
        </figure>
        <p>Quick questions:</p>
        <ul>
          <li>
            <strong>
              Does a promise in the prompt limit what the agent can do?
            </strong>{" "}
            Not by itself. The software must check the proposed tool call
            against the agent&apos;s scope.
          </li>
          <li>
            <strong>Does an approval help?</strong> It helps most when the
            approver sees the exact action and its inputs.
          </li>
          <li>
            <strong>Can a person approve an out-of-scope action?</strong> No. In
            this design, approval cannot widen scope.
          </li>
        </ul>
      </section>

      <section id="risk">
        <h2 tabIndex={-1}>
          Ask whether the shop can undo each action&apos;s effect.
        </h2>
        <p>
          Five actions the shop&apos;s agent might be asked to take. For each
          one, ask whether the shop can undo the effect and who else is
          affected.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className="micro">
              Five actions in the shop&apos;s support agent
            </caption>
            <thead>
              <tr>
                <th scope="col">Action</th>
                <th scope="col">Can the shop undo the effect?</th>
                <th scope="col">Who else is affected?</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">
                  A. Look up a customer&apos;s shipping status, shown only to
                  staff
                </th>
                <td data-label="Can the shop undo the effect?">
                  The order record is not changed. The view shown to staff
                  cannot be taken back.
                </td>
                <td data-label="Who else is affected?">
                  The customer&apos;s data is read and shown to staff.
                </td>
              </tr>
              <tr>
                <th scope="row">
                  B. Save a reply as a draft that only staff can see (not sent)
                </th>
                <td data-label="Can the shop undo the effect?">
                  Yes. Staff can edit or delete the draft.
                </td>
                <td data-label="Who else is affected?">Staff only.</td>
              </tr>
              <tr>
                <th scope="row">C. Send a reply email to the customer</th>
                <td data-label="Can the shop undo the effect?">
                  Generally no. Once delivered, a message usually cannot be
                  recalled.
                </td>
                <td data-label="Who else is affected?">The customer.</td>
              </tr>
              <tr>
                <th scope="row">D. Refund $25 to the customer</th>
                <td data-label="Can the shop undo the effect?">
                  No. Once the refund completes, the shop cannot cancel it.
                  Recovering the money would be a separate transaction.
                </td>
                <td data-label="Who else is affected?">
                  The customer, and the shop&apos;s money.
                </td>
              </tr>
              <tr>
                <th scope="row">
                  E. Permanently delete a customer&apos;s account and order
                  history
                </th>
                <td data-label="Can the shop undo the effect?">
                  No. The shop keeps no copy, so the removed data cannot be
                  restored.
                </td>
                <td data-label="Who else is affected?">The customer.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="gate">
        <h2 tabIndex={-1}>Place the gate where a person can check it.</h2>
        <p>
          The shop uses three tiers. They are a teaching model, not an industry
          standard. Each tier has one trigger.
        </p>
        <ul>
          <li>
            <strong>Tier 1, run and log:</strong> runs without approval, with a
            log. The trigger is that neither Tier 2 nor Tier 3 applies. In this
            lesson, staff-only lookups and staff-only drafts are Tier 1. A read
            whose result reaches a customer is Tier 2.
          </li>
          <li>
            <strong>Tier 2, run after a person approves:</strong> an approval
            gate. The trigger is that the action reaches a customer or moves
            money.
          </li>
          <li>
            <strong>Tier 3, never run from the agent:</strong> the policy&apos;s
            label for actions the agent&apos;s scope excludes. The shop&apos;s
            example is permanent deletion of data it cannot restore. A person
            uses an admin process instead.
          </li>
        </ul>
        <p>
          The risk tier check runs only on actions that pass the scope check. It
          chooses between Tier 1 and Tier 2.
        </p>
        <figure className={styles.flow} aria-labelledby="gate-flow-title">
          <figcaption id="gate-flow-title" className="micro">
            How a Tier 2 action passes the gate.
          </figcaption>
          <ol className={styles.steps}>
            <li className={styles.box}>Scope check: in scope</li>
            <li className={styles.box}>Risk tier check: Tier 2</li>
            <li className={styles.box}>
              Approval gate: a person reads the exact action and its inputs (for
              a refund, the order and the amount)
            </li>
            <li className={styles.split}>
              <span className={styles.box}>Approved: runs</span>
              <span className={styles.boxMuted}>
                Rejected or no decision: nothing runs
              </span>
            </li>
          </ol>
        </figure>
        <p>
          A Tier 1 action skips the gate. It runs and is logged. The figure
          shows only the Tier 2 path.
        </p>
        <div className="callout">
          <strong>Common mistake:</strong> logging after an action is a record,
          not a gate. A gate must stop the action until a person decides.
        </div>
      </section>

      <section id="try-it">
        <h2 tabIndex={-1}>Match approval to risk.</h2>
        <p>Try it in this order:</p>
        <ol>
          <li>Read the action and who it reaches.</li>
          <li>
            Ask whether it is in scope. Items A to D are in scope; item E is
            not, so it is refused.
          </li>
          <li>
            For an in-scope action, pick the control: run and log, or run after
            a person approves.
          </li>
        </ol>
        <Lab />
      </section>

      <section id="fatigue">
        <h2 tabIndex={-1}>An approval only helps if it is read.</h2>
        <p>
          When every step asks for approval, an approver may click yes without
          checking. That can weaken the gate. One fix is to ask only for actions
          that need approval, and to show the exact action and its inputs each
          time.
        </p>
        <p>
          A blanket &ldquo;approve all&rdquo; button can let actions run without
          individual review. This is a possible failure pattern, not a measured
          result.
        </p>
      </section>

      <Check
        id="check"
        question="The support agent can look up order status for staff, save staff-only drafts, send replies to customers and issue refunds to customers. Which design fits the risk best?"
        options={[
          "No limits: the agent does whatever the model chooses, with no software check or person involved.",
          "A prompt instruction that refunds only small amounts; the rest of the agent is unchanged.",
          "Lookups and drafts run with logging; replies and refunds need a person's approval.",
        ]}
        correct={2}
        wrongFeedback={[
          "Usefulness does not require removing every check. This design would let a wrong refund go through with no check on it.",
          "An instruction is a request. The limit should be enforced in code, not only in the prompt. Under this policy, even a small refund moves money and needs a person's approval.",
          "",
        ]}
        explanation="Lookups and drafts stay inside the shop. Replies and refunds reach a customer or move money, so a person reviews them first."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2>Take this with you.</h2>
          <p>
            Scope comes first: a promise in the prompt is not a permission, and
            the software refuses what is out of scope. For in-scope actions,
            staff-only lookups and drafts run with a log, while actions that
            reach a customer or move money wait for a person&apos;s approval of
            the exact action.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-9">
          Back to Chapter 9: Tools and Agents Fundamentals →
        </Link>
      </section>
    </LessonFrame>
  );
}
