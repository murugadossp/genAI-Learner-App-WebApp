import Image from "next/image";
import benchmark_gap_img from "./images/benchmark-gap.webp";
import test_set_img from "./images/test-set.webp";
import rubric_checks_img from "./images/rubric-checks.webp";
import check_limits_img from "./images/check-limits.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { RubricLab } from "./RubricLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.5"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Task-specific evaluation"
      lead="A high score on a public leaderboard does not guarantee a model works on your product. To know whether an AI feature helps real users, you need your own test cases, a clear rubric, and a mix of automated checks and human review."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Why public benchmarks are not enough.</h2>
        <p>
          A <strong>public benchmark</strong> is a shared exam used to compare
          models on general tasks such as trivia, maths, or coding. It helps
          shortlist models, but it rarely matches your users&apos; wording,
          records, or rules.
        </p>
        <p>
          <strong>Task-specific evaluation</strong> tests a model on your own
          real user cases using a <strong>rubric</strong>—a short written
          checklist of what makes an output acceptable. In this lesson, our
          running example is a <strong>parcel delivery support helper</strong>{" "}
          that drafts short customer replies from an order record.
        </p>
        <figure className={styles.figure}>
          <Image
            src={benchmark_gap_img}
            alt="Comparison of Public benchmark with General exam and Broad score on the left against Task-specific eval with Real user cases and Task rubric on the right, with an analogy that a general driving test does not check your local route."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Public benchmarks measure broad capability; task-specific evaluation
            tests your own users&apos; cases and rules.
          </figcaption>
        </figure>
        <p>We will build the helper&apos;s evaluation in three steps:</p>
        <ol>
          <li>
            Collect a <strong>representative test set</strong> of real user
            messages.
          </li>
          <li>
            Write a concrete <strong>rubric</strong> of pass/fail checks.
          </li>
          <li>
            Compare three scoring methods: a <strong>code check</strong>, a{" "}
            <strong>model-based check</strong>, and{" "}
            <strong>human review</strong>.
          </li>
        </ol>
      </section>

      <section id="test-set">
        <h2 tabIndex={-1}>Build a test set from real user cases.</h2>
        <p>
          A <strong>representative test set</strong> is a collection of real
          inputs that reflects what users actually send. It mixes{" "}
          <strong>common cases</strong> (everyday requests),{" "}
          <strong>edge cases</strong> (unusual or tricky requests), and{" "}
          <strong>past failures</strong> (inputs that previously caused a bad
          reply, kept so future versions are re-checked on them).
        </p>
        <figure className={styles.figure}>
          <Image
            src={test_set_img}
            alt="Three input groups — Common cases such as Where is my parcel, Edge cases such as Missing apartment, and Past failures such as Depot hold, no date (kept after an earlier version invented a delivery date) — flowing into a Representative test set card."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A representative test set combines everyday requests, tricky edge
            cases, and past failures.
          </figcaption>
        </figure>
        <div className={styles.exampleBox}>
          <p>
            <strong>In the parcel helper (illustrative test inputs):</strong>
          </p>
          <p>
            • <em>Common case:</em> &ldquo;Where is my parcel?&rdquo; paired
            with a normal in-transit order record.
          </p>
          <p>
            • <em>Edge case:</em> &ldquo;Can you change the delivery address to
            my office?&rdquo; paired with a record that has a 6 PM cutoff.
          </p>
          <p>
            • <em>Past failure input:</em> &ldquo;When will my parcel
            arrive?&rdquo; paired with a depot-hold record that has no scheduled
            date (kept after an earlier version invented a delivery date).
          </p>
        </div>
        <p>
          Think of testing a new delivery driver on real neighbourhood routes
          with narrow alleys and missing house numbers, not only in an empty
          parking lot. The analogy is loose: the same test cases can be reused
          after every change, whereas traffic changes every day.
        </p>
      </section>

      <section id="rubric">
        <h2 tabIndex={-1}>Write a concrete rubric.</h2>
        <p>
          A <strong>rubric</strong> turns a vague goal like &ldquo;helpful
          reply&rdquo; into observable pass/fail checks. Asking reviewers to
          rate a reply from 1 to 10 often leads to disagreement because everyone
          weighs mistakes differently.
        </p>
        <p>
          Specific yes/no criteria often improve agreement between reviewers. In
          our parcel helper, a reply earns an <strong>Overall Pass</strong> only
          when it passes all three checks:
        </p>
        <ol>
          <li>
            <strong>Matches the order record:</strong> every status, date, and
            delivery note matches the record; if no delivery date is scheduled,
            the reply does not invent one.
          </li>
          <li>
            <strong>Addresses the customer&apos;s question:</strong> directly
            responds to the topic the customer asked about, even if the answer
            is &ldquo;no&rdquo; or asks for a next step.
          </li>
          <li>
            <strong>Follows format rules:</strong> includes the exact parcel ID
            from the record (such as <code>PKG-402</code>) and stays under 60
            space-separated words (59 words or fewer).
          </li>
        </ol>
        <figure className={styles.figure}>
          <Image
            src={rubric_checks_img}
            alt="Comparison of Vague rating with Rate 1 to 10 and Reviewers disagree on the left against Concrete rubric with Matches order record, Answers question, and ID plus under 60 words on the right."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Breaking quality into specific pass/fail checks helps reviewers
            agree more often than a vague 1-to-10 rating.
          </figcaption>
        </figure>
        <p>
          Everyday example: a home inspection checklist asks observable
          questions (&ldquo;Does the front lock latch?&rdquo;) instead of asking
          for a vague &ldquo;looks nice&rdquo; score.
        </p>
      </section>

      <section id="graders">
        <h2 tabIndex={-1}>Compare automated checks and human review.</h2>
        <p>
          Once you have a test set and rubric, you need a way to score outputs.
          Three common methods each catch different problems, so teams typically
          combine them:
        </p>
        <div className={styles.cardGrid}>
          <div className={styles.methodCard}>
            <h3>Code check</h3>
            <p>
              <strong>What it does:</strong> runs fixed software rules that give
              the same result every time (for example, checking that{" "}
              <code>PKG-402</code> appears and the reply has fewer than 60
              words).
            </p>
            <p>
              <strong>Limit:</strong> fast, low-cost, and repeatable, but these
              format checks skip meaning—they do not verify whether the reply
              matches the order record or answers the customer&apos;s question.
            </p>
          </div>
          <div className={styles.methodCard}>
            <h3>Model-based check</h3>
            <p>
              <strong>What it does:</strong> uses another AI model to score
              meaning against your written rubric across many replies quickly.
            </p>
            <p>
              <strong>Limit:</strong> can miss subtle contradictions or favour
              polite, smooth wording. It needs <strong>calibration</strong>
              —comparing the grader&apos;s scores against human-reviewed
              examples, adjusting the rubric or grader where they disagree, and
              re-checking it on other reviewed cases.
            </p>
          </div>
          <div className={styles.methodCard}>
            <h3>Human review</h3>
            <p>
              <strong>What it does:</strong> a person reads the message, order
              record, and reply and scores them with the rubric.
            </p>
            <p>
              <strong>Limit:</strong> well suited for spotting subtle domain
              errors and new failure modes nobody wrote a rule for yet, but
              slow, costly, and still inconsistent if the rubric is vague.
            </p>
          </div>
        </div>
        <figure className={styles.figure}>
          <Image
            src={check_limits_img}
            alt="Three side-by-side cards comparing Code check with Fast format rules and Skips meaning, Model-based check with Scales to meaning (checks meaning across many replies) and Needs calibration, and Human review with Spots subtle errors and Slow and costly."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Each scoring method checks different things and has its own limits.
          </figcaption>
        </figure>
        <p>
          Everyday example: a spell-checker catches typos instantly, a peer
          reader spots confusing sentences quickly, and a subject editor catches
          subtle factual errors. None of the three replaces the others.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Score outputs with a rubric.</h2>
        <div className={styles.exampleBox}>
          <p>
            <strong>Worked example (separate from the practice cases):</strong>{" "}
            Suppose order <code>PKG-108</code> says{" "}
            <em>Returned to sender — damaged box</em>, and a draft reply says{" "}
            <em>
              &ldquo;Parcel PKG-108 is waiting at the pickup locker.&rdquo;
            </em>{" "}
            Criterion 1 fails because the status contradicts the record, even
            though <code>PKG-108</code> is included and the reply is under 60
            words.
          </p>
          <p>
            <strong>Try it in this order:</strong>
          </p>
          <ol>
            <li>
              Read the customer message, order record, and draft reply for{" "}
              <strong>Case 1: Arrival time</strong>.
            </li>
            <li>
              Mark <strong>Pass</strong> or <strong>Fail</strong> for each of
              the three rubric criteria, then click{" "}
              <strong>Compare with graders</strong>.
            </li>
            <li>
              Try <strong>Case 2: Stuck parcel</strong>,{" "}
              <strong>Case 3: Address change</strong>, and{" "}
              <strong>Case 4: Porch drop-off</strong> to see where code checks
              shine and where automated checks still need human review.
            </li>
          </ol>
        </div>
        <RubricLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            Does a top leaderboard model still need task-specific evaluation?
          </dt>
          <dd>
            Yes. Public leaderboards test broad tasks, not your order records,
            policies, or edge cases.
          </dd>
          <dt>
            If a model-based check agrees with humans once, can we stop human
            review?
          </dt>
          <dd>
            No. Prompts, models, and user questions drift over time, so periodic
            human spot-checks are needed to keep the grader calibrated and spot
            new failure modes.
          </dd>
          <dt>Why use specific yes/no criteria instead of a 1-to-10 score?</dt>
          <dd>
            Specific pass/fail checks make each rule observable, which often
            reduces disagreement between reviewers and makes failures easier to
            fix.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question='A team picks a model from a public leaderboard for its parcel helper and runs only two automated code checks: parcel ID present and under 60 words. Every test reply passes both checks, yet a spot-check finds replies promising next-day delivery when the order record says "Held at depot — Delivery date: Not scheduled". What does this show about the team&apos;s evaluation?'
        options={[
          "The public leaderboard was out of date, so switching to a newer public benchmark will catch the wrong delivery dates.",
          "Automated code checks are unreliable for format rules, so the team should stop running them.",
          "The leaderboard reflects general tasks and the two code checks verify only format rules—neither checks whether replies match the order record.",
          "The 60-word limit is too strict and caused the model to invent the delivery date.",
        ]}
        correct={2}
        explanation="A public leaderboard reflects broad tasks, and the two code checks verify only parcel ID presence and word count. Catching unsupported delivery promises requires task-specific checks for meaning, such as a rubric scored by human review or a calibrated model-based check."
        wrongFeedback={[
          "Another public benchmark still tests general tasks rather than checking whether replies match your order records.",
          "The code checks worked as designed for parcel ID and word count. The gap is that those format rules do not verify factual accuracy against the order record.",
          "",
          "Nothing in the scenario shows the word limit caused the invented date; the replies passed the length rule while still contradicting the unscheduled depot hold.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <p>
          Public benchmarks can help shortlist a model, but they do not test
          your product. Build a representative test set from real user cases,
          define a concrete pass/fail rubric, and combine fast code checks,
          calibrated model-based checks, and targeted human review—because every
          single method has limits.
        </p>
      </section>
    </LessonFrame>
  );
}
