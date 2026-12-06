import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import failureImg from "./images/failure-timeout.webp";
import retryImg from "./images/retry-check.webp";
import compensationImg from "./images/compensation.webp";
import limitImg from "./images/limit-handoff.webp";
import styles from "./lesson.module.css";
import { RefundLab } from "./RefundLab";

export default function Lesson() {
  return (
    <LessonFrame
      number="06"
      chapter={{
        label: "Tools and Agents Fundamentals",
        href: "/course/chapter-9",
      }}
      title="Failure recovery and safe stopping"
      lead="An agent run takes steps toward a goal. A step can fail after it has already changed something outside the run, and repeating it can repeat that change. This lesson shows how to choose between a retry, a correction, a handoff to a person and a stop."
    >
      <section id="vocabulary">
        <h2 tabIndex={-1}>Seven words for a failed step.</h2>
        <p>
          This lesson uses <strong>run</strong>, <strong>step</strong>,{" "}
          <strong>tool</strong>, <strong>stop</strong>,{" "}
          <strong>observation</strong> and <strong>checkpoint</strong> with the
          same meanings as earlier lessons. A <strong>result</strong> is what a
          step returns. The loop reads that result as an observation. This
          lesson adds seven terms:
        </p>
        <ul>
          <li>
            <strong>Failure:</strong> a step that returns an{" "}
            <strong>error reply</strong> (a message reporting a problem), or
            gives no reply within the <strong>time limit</strong> (how long the
            run waits). A missing reply is called a <strong>timeout</strong>.
          </li>
          <li>
            <strong>Side effect:</strong> a change a step makes outside the run,
            such as money moving or an email being sent.
          </li>
          <li>
            <strong>Lookup:</strong> a request for information, such as asking
            the payment service whether it has recorded a refund. In this
            example, a lookup checks the refund record without changing it or
            moving money.
          </li>
          <li>
            <strong>Retry:</strong> running a failed step again. A repeat of a
            step with a side effect counts against the limit.
          </li>
          <li>
            <strong>Compensation:</strong> a new action that corrects an effect
            that already happened. In this example, it does not remove the first
            action.
          </li>
          <li>
            <strong>Handoff:</strong> the run ends and passes its task, with a
            report, to a person. If the step needs an{" "}
            <strong>approval gate</strong> (a point where an authorised person
            must approve the exact action before it runs), the person may be the
            approver.
          </li>
          <li>
            <strong>Limit:</strong> a cap set by the builder, the person or team
            that sets the run&apos;s rules. In this lesson, the limit is 1 retry
            per step.
          </li>
        </ul>
        <div className={styles.example}>
          <strong>The running example:</strong> a support run refunds a
          duplicate charge on order A-1043. The customer was charged $40 twice.
          Charge C-1 is valid, and charge C-2 is the duplicate. The run has four
          steps:
          <ol className={styles.steps}>
            <li>Find the duplicate charge. This is a lookup.</li>
            <li>Refund C-2 for $40. This moves money.</li>
            <li>Record the refund on the order.</li>
            <li>Send the customer a confirmation email.</li>
          </ol>
          The goal: the customer is refunded once for C-2 and told by email. The
          example has these rules, and the lesson uses them throughout:
          <ul className={styles.rules}>
            <li>
              The refund tool treats each refund request as a separate refund. A
              request that succeeds issues a refund, so a repeat can duplicate a
              refund the first request already issued.
            </li>
            <li>
              A refund is either recorded at once or never made. After an error
              reply or a timeout, a successful lookup on C-2 shows the true
              state: a recorded refund, or none. Real services can have pending
              states (still being processed), so this is a simplification.
            </li>
            <li>
              A repeated confirmation email is harmless here. The refund is the
              step that can double the harm.
            </li>
          </ul>
        </div>
      </section>

      <section id="failure">
        <h2 tabIndex={-1}>A timeout does not say what happened.</h2>
        <p>
          In the example, the refund request for C-2 gets no reply within 30
          seconds. The run cannot tell whether the refund was made. In this
          example, an error reply also leaves the refund outcome unknown.
        </p>
        <p>
          A missing reply is not the same as no effect. The step may have run,
          and the reply may have been lost on the way back.
        </p>
        <figure className={styles.figure}>
          <Image
            src={failureImg}
            alt="Diagram titled A timeout does not say what happened, with the subtitle The refund may have happened, or not. A Run card sends a solid arrow labelled Refund request to a Payment service card that asks Refund made? A separate red dashed card says No reply in 30 seconds, with no arrow connecting it to any card. Bottom cards: Analogy, a phone call drops mid-sentence; and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            The run sends a request and gets no reply. The reply is missing, so
            the run cannot tell whether the service acted.
          </figcaption>
        </figure>
        <div className="callout">
          <strong>Everyday example:</strong> a phone call drops mid-sentence.
          You do not know whether the other person heard you, so you do not know
          what to say next.
        </div>
      </section>

      <section id="retry">
        <h2 tabIndex={-1}>Check the refund before you repeat it.</h2>
        <p>
          A retry runs a failed step again. It can help when the failed step had
          no effect, or when a repeat is harmless. It can cause harm when the
          step changes something outside the run and the first attempt did take
          effect.
        </p>
        <p>
          <strong>Worked example:</strong> suppose the run retries the refund
          straight away. If the first refund was already issued and the second
          request also succeeds, the customer gets $80 back on a $40 duplicate.
        </p>
        <p>
          In this example, the fix is a lookup first. This lookup does not
          change the record or move money, so it can show the state without
          changing it.
        </p>
        <figure className={styles.figure}>
          <Image
            src={retryImg}
            alt="Diagram titled Check the refund before you repeat it, with the subtitle Look up first, then decide. A pink Refund request failed card leads to a lavender card Look up refunds on C-2. Two arrows split from it: the upper one leads to Refund found, then Record it, then continue; the lower one leads to No refund found and retry unused, then Retry once (1 of 1). No arrow points back into the lookup. Bottom cards: Analogy, check your bank before paying a bill twice; and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            The lookup comes before any repeat of the refund. A refund the
            payment service already recorded is recorded on the order and not
            refunded again. This picture shows the first failure, while a retry
            is still unused.
          </figcaption>
        </figure>
        <div className="callout">
          <strong>Everyday example:</strong> check your bank before paying a
          bill twice. A second payment is a second charge.
        </div>
        <p>After a failed refund step, the run does this:</p>
        <ol>
          <li>
            Look up refunds on C-2. This does not use the refund&apos;s retry.
            If the lookup fails, repeat it once. If the second lookup fails,
            report that the refund for C-2 is unconfirmed and the lookup failed.
            Hand off with that report if someone can take over. Otherwise, stop
            with the report.
          </li>
          <li>
            If the lookup shows a recorded refund, record it on the order and
            continue to the email. Do not refund again.
          </li>
          <li>
            If the lookup shows no recorded refund and the refund&apos;s retry
            is unused, retry the refund once. If the retry succeeds, record the
            refund on the order and continue to the email. If it fails, look up
            C-2 again. The retry is now used, so the refund is not repeated
            again.
          </li>
          <li>
            If the lookup shows no recorded refund and the retry is already
            used, report that no refund is recorded for C-2 and the refund retry
            is used. Hand off with that report if someone can take over.
            Otherwise, stop with the report.
          </li>
        </ol>
        <p>
          The confirmation email is different. If both attempts send it, the
          customer may get two copies. That is harmless in this example. The
          builder&apos;s policy is to retry the email up to the limit before any
          handoff.
        </p>
        <p>Quick questions:</p>
        <ul>
          <li>
            <strong>Does retrying always improve reliability?</strong> No. Retry
            within the allowed limit when repeating the step is safe and another
            attempt could help. For this refund, retry only if the lookup
            confirms that no refund was made. A retry after a recorded refund
            can double the money.
          </li>
          <li>
            <strong>Is stopping silently after a failed refund safe?</strong>{" "}
            No. The next person cannot tell that the refund may have happened
            and still needs checking.
          </li>
          <li>
            <strong>Does a checkpoint show whether the refund happened?</strong>{" "}
            Not by itself. A checkpoint saves what the run knows, so the run can
            resume later. Saved after the timeout but before a lookup, it holds
            only the run&apos;s own record of the timeout. It does not confirm
            the refund. A checkpoint saved after a lookup can hold that lookup
            result.
          </li>
        </ul>
      </section>

      <section id="compensation">
        <h2 tabIndex={-1}>A correction is a new action, not an undo.</h2>
        <p>
          Suppose the confirmation email went out saying $80 by mistake. The
          refund was $40. The first email is already sent, and the run cannot
          take it back. The run can only add a new action.
        </p>
        <p>
          <strong>Compensation</strong> is that new action. Here it is a
          correction email that states the $40 refund. The first email stays
          sent. In this example, the correction does not remove it.
        </p>
        <figure className={styles.figure}>
          <Image
            src={compensationImg}
            alt="Diagram titled A correction is a new action, with the subtitle The first email stays sent. A red card says First email: says $80 and an arrow labelled Then leads to a green card Correction email: says $40. A note reads The first email stays sent. Bottom cards: Analogy, a credit note fixes a bill; and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            The correction comes after the first email. It is a second action,
            and, in this example, in this example, it does not remove the first.
          </figcaption>
        </figure>
        <p>
          A correction is an action too. It can fail, and it needs to be
          allowed. In this example, the run&apos;s rules allow it to send the
          confirmation and the correction without asking a person for approval.
        </p>
        <div className="callout">
          <strong>Everyday example:</strong> a bill has a wrong line. The wrong
          line stays on the bill, and a credit note (a separate record that
          reduces or corrects what is owed) fixes the balance.
        </div>
      </section>

      <section id="limit">
        <h2 tabIndex={-1}>At the limit, ask a person or stop with a report.</h2>
        <p>
          The builder&apos;s limit is 1 retry per step. When a step has failed
          and the limit is used up, the run cannot try again. If it cannot
          continue safely, it hands off with a report, if someone can take over.
          Otherwise it stops with the report. A handoff ends the run, and the
          person who takes over gets the report of what is done and what is not.
        </p>
        <figure className={styles.figure}>
          <Image
            src={limitImg}
            alt="Diagram titled At the email retry limit, ask a person, with the subtitle Stop retrying and pass on a report. Arrows run left to right through: a red card Email timed out again, an amber card Retry limit reached: 1 of 1, a lavender card Stop retrying, and a blue card Ask a person to take over. An arrow leads down to a green card Report: refund R-88 done, email not confirmed. Bottom cards: Analogy, a cashier cannot finish a card payment; and Key takeaways, which end with: This handoff leaves the email unconfirmed."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            At the email retry limit, the run stops retrying. In this example, a
            person is available, so the run hands off with a report. R-88 is the
            payment service&apos;s reference for the $40 refund.
          </figcaption>
        </figure>
        <p>
          <strong>Stop with a report</strong> is for a different case: the run
          cannot continue safely, and no person can take over. For example, the
          lookup tool is down and nobody is on duty. The run ends and writes
          down what is confirmed and what still needs checking.
        </p>
        <p>
          <strong>Stop with no report</strong> is, in this example, wrong after
          a failure that may have changed something, because the next person
          needs to know what was confirmed and what still needs checking.
        </p>
        <div className="callout">
          <strong>Everyday example:</strong> a cashier cannot finish a card
          payment. The cashier does not guess. The cashier calls a manager with
          the receipt.
        </div>
        <p>
          &ldquo;Email not confirmed&rdquo; means the run has no confirmation
          that the email was sent. How to pick a limit is a later topic. This
          lesson uses one fixed limit so that the choices are easy to follow.
        </p>
        <Check
          title="Check this decision."
          question="The refund for C-2 timed out and its retry is used. The lookup failed, its one repeat also failed, and the lookup tool is down. Nobody is on duty to take over. Which response fits?"
          options={[
            "Retry the refund now, since the lookup cannot check it.",
            "Stop and write a report: the refund for C-2 is unconfirmed, and the lookup tool is down.",
            "Mark the refund as made and send the confirmation email.",
          ]}
          correct={1}
          wrongFeedback={[
            "The refund's retry is already used, and the state of C-2 is unknown. Repeating the refund could issue a second refund.",
            "",
            "Nothing confirms the refund, so recording it as made would be a guess.",
          ]}
          explanation="The lookup and its one repeat both failed, and nobody can take over. The run stops and writes down what is confirmed and what still needs checking."
        />
      </section>

      <section id="try-it">
        <h2 tabIndex={-1}>Handle the refund run, one stage at a time.</h2>
        <p>
          In this lab, you choose the run&apos;s next response at each stage.
          The run log lists the actions the run took. Try it in this order:
        </p>
        <ol>
          <li>
            Read the stage: what failed, what is known, and how many retries are
            used.
          </li>
          <li>Choose one response. Only one choice is right at each stage.</li>
          <li>
            Run it. A wrong choice is not run: its feedback says why, and the
            stage stays where it was.
          </li>
          <li>Read the result, then choose again until the run ends.</li>
        </ol>
        <RefundLab />
      </section>

      <Check
        id="check"
        question="The confirmation email went out saying $80 by mistake. The refund was $40, and the first email is already sent. The run may send a correction email, and it cannot delete a sent email. Which response fits?"
        options={[
          "Refund the customer $40 more, so the amount in the email is correct.",
          "Delete the first email from the customer's inbox and stop.",
          "Send a correction email that states the $40 refund; the first email stays sent.",
        ]}
        correct={2}
        wrongFeedback={[
          "The refund was $40. Refunding $40 more is a new money movement, not a correction of the email.",
          "This run has no way to delete an email that was already sent, so it cannot undo the first email.",
          "",
        ]}
        explanation="The correction is a new action. It states the true amount, and the first email stays sent, because the run cannot take it back."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2>Take this with you.</h2>
          <p>
            After a failure, do not assume the step had no effect. Look up the
            state before repeating a step that could double a harm. Retry within
            the limit when a repeat is harmless. When the limit is used up, stop
            retrying that step. If the run cannot continue safely, hand off with
            a report if someone can take over. Otherwise, stop with the report.
            When an effect has already happened, a correction is a new action;
            in this example, it does not remove the first.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-9">
          Back to Tools and Agents Fundamentals →
        </Link>
      </section>
    </LessonFrame>
  );
}
