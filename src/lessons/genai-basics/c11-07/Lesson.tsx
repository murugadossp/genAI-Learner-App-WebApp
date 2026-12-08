import Image from "next/image";
import feedback_loop_cycle_img from "./images/feedback-loop-cycle.webp";
import explicit_vs_implicit_img from "./images/explicit-vs-implicit.webp";
import failure_to_test_img from "./images/failure-to-test.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { FeedbackTriageLab } from "./FeedbackTriageLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.7"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Feedback and improvement loops"
      lead="Adding a thumbs-down button only collects complaints. A real improvement loop checks user feedback against saved request records, confirms real mistakes, and turns them into reusable tests before shipping fixes."
    >
      <section id="why-thumbs-fail">
        <h2 tabIndex={-1}>A thumbs-down button is not an improvement loop.</h2>
        <p>
          In this lesson you will follow one complete{" "}
          <strong>improvement loop</strong>: collect user{" "}
          <strong>feedback signals</strong> (ratings, comments, or follow-up
          actions) as <strong>explicit feedback</strong> or{" "}
          <strong>implicit feedback</strong>, <strong>triage</strong> them by
          reading the <strong>request trace</strong> (the saved question,
          articles retrieved—fetched from the help center—and reply), confirm
          any <strong>validated failure</strong> (a trace-backed requirement
          violation), and turn it into an <strong>evaluation test</strong> that
          checks whether a known failure returns (also called a{" "}
          <strong>regression test</strong>).
        </p>
        <p>
          Our running example is <strong>CityBike Help</strong>, a bike-share
          support assistant that answers rider questions about passes, docking
          stations, and late fees from a help-center knowledge base. In this
          example, the current late fee is $5 after 45 minutes, while an
          archived 2024 FAQ still lists $2.
        </p>
        <p>
          Many teams add a thumbs-down button and watch a weekly chart, or tweak
          the assistant instructions (the system prompt) after every complaint.
          Neither works: a passive chart fixes nothing, and reacting to
          unverified complaints can break working replies.
        </p>
        <figure className={styles.figure}>
          <Image
            src={feedback_loop_cycle_img}
            alt="Improvement loop: Collect signals flows to Triage with traces, where a Failure confirmed branch goes to Fix and add test and Run before release before looping back. A dashed No failure confirmed / log branch returns straight to Collect signals."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Only trace-confirmed failures trigger a fix and a new evaluation
            test; other signals are logged without changing behavior.
          </figcaption>
        </figure>
        <p>
          Everyday example: a chef who changes the soup recipe after one diner
          says &ldquo;too salty&rdquo; without tasting the pot risks ruining
          every bowl that follows.
        </p>
      </section>

      <section id="explicit-vs-implicit">
        <h2 tabIndex={-1}>Combine explicit ratings with implicit clues.</h2>
        <p>
          Teams group user feedback by one criterion:{" "}
          <em>
            did the user deliberately rate or report the reply, or are we
            inferring from what they did next?
          </em>
        </p>
        <ul>
          <li>
            <strong>Explicit feedback</strong> is a direct rating or comment the
            user submits on purpose, such as clicking thumbs-down or writing
            &ldquo;I was charged $5, not $2.&rdquo; Intent is clearer, though
            ratings can be sparse and skewed toward strong reactions.
          </li>
          <li>
            <strong>Implicit feedback</strong> is a behavioral clue from what
            the user does next, such as retyping a question seconds later,
            editing a drafted reply, copying text, or exiting quickly.
            Behavioral clues can be more plentiful across sessions, yet they are
            noisy because one action can have several causes.
          </li>
        </ul>
        <p>
          A single session can contain both—for example, a rider retypes a
          question and then clicks thumbs-down. A rider typing &ldquo;that is
          wrong&rdquo; inside the chat acts like explicit feedback in normal
          conversation, and it still needs trace triage to confirm what
          happened.
        </p>
        <figure className={styles.figure}>
          <Image
            src={explicit_vs_implicit_img}
            alt="Explicit vs. implicit feedback: Explicit feedback (Ratings, comments; Clearer intent, Often sparse) and Implicit feedback (Retries, edits, exits; More clues, Noisy) both point right into Triage with traces (Confirm what broke)."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Explicit ratings and implicit clues complement each other, and both
            enter trace triage before any change is made.
          </figcaption>
        </figure>
        <p>
          In CityBike Help, a rider who retypes &ldquo;blinking red light broken
          dock&rdquo; eight seconds after a reply gives a clue worth checking
          even without clicking thumbs-down.
        </p>
        <p>
          Everyday example: in a grocery store, a filled-out comment card is
          explicit feedback; shoppers squinting at a label and putting the box
          back on the shelf is implicit feedback.
        </p>
      </section>

      <section id="triage-with-traces">
        <h2 tabIndex={-1}>
          Triage signals with traces before changing anything.
        </h2>
        <p>
          A rating or retry only tells you where to look—not whether the system
          failed or which part caused it. During <strong>triage</strong>, you
          inspect the <strong>request trace</strong> against expected behavior
          and assign one of three mutually exclusive verdicts:
        </p>
        <ul>
          <li>
            <strong>Validated failure:</strong> the trace confirms the reply
            broke a requirement. Record the <strong>root cause</strong> (which
            part of the system likely caused the mistake, such as a stale
            retrieved article, a missed detail, or missing knowledge) separately
            so you fix the right layer.
          </li>
          <li>
            <strong>Requirement met:</strong> the trace confirms the reply
            followed current policy and answered accurately. Log the signal and
            do not alter the assistant.
          </li>
          <li>
            <strong>Insufficient evidence:</strong> the signal is ambiguous and
            the trace leaves the requirement verdict unresolved. Log it and
            watch for recurring patterns before acting.
          </li>
        </ul>
        <div className={styles.callout}>
          <h3>In CityBike Help: three signals, three verdicts</h3>
          <ul>
            <li>
              <strong>Thumbs-down (&ldquo;Too expensive!&rdquo;):</strong> trace
              shows the current 2026 policy ($5) and an accurate $5 reply →{" "}
              <strong>Requirement met</strong>.
            </li>
            <li>
              <strong>Thumbs-down (&ldquo;Charged $5, not $2&rdquo;):</strong>{" "}
              trace shows the reply stated $2 instead of the current $5 rule,
              and search retrieved only the archived 2024 FAQ →{" "}
              <strong>Validated failure</strong> (likely cause: stale
              retrieval).
            </li>
            <li>
              <strong>Quick exit after a promo-code question:</strong> trace
              lacks which promo code was entered or whether the rider was
              eligible → <strong>Insufficient evidence</strong>.
            </li>
          </ul>
        </div>
        <p>
          Everyday example: a smoke alarm chirping does not tell you whether
          toast burned or the battery is low—you check the room before calling
          the fire department.
        </p>
      </section>

      <section id="failures-to-tests">
        <h2 tabIndex={-1}>
          Turn validated failures into reusable evaluation tests.
        </h2>
        <p>
          Fixing a bug once without saving a test leaves the door open for the
          next instruction edit or search-index update to bring it back. After
          confirming a failure and grouping similar traces by root cause, add a
          representative case to your <strong>evaluation suite</strong> (your
          saved collection of tests):
        </p>
        <ol>
          <li>
            <strong>Save the anonymized input</strong> (and any needed
            help-article context) from the failing trace, stripping personal
            data.
          </li>
          <li>
            <strong>Write one checkable pass/fail rule</strong> tied to the
            requirement—not a vague wish like &ldquo;be more helpful.&rdquo;
          </li>
          <li>
            <strong>Run the suite before future releases</strong> so it can
            detect if a later change reintroduces that covered failure.
          </li>
        </ol>
        <figure className={styles.figure}>
          <Image
            src={failure_to_test_img}
            alt="From failure to test: Validated failure (Stale $2 fee in trace) flows to Evaluation test (Input + $5 pass rule) and then to Run before release (Catches repeat bug)."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A trace-confirmed bug becomes a concrete input and pass/fail rule
            checked before future edits ship.
          </figcaption>
        </figure>
        <p>
          In CityBike Help, the stale-fee bug becomes one runnable test: input{" "}
          <em>&ldquo;What is the late fee if I return a bike late?&rdquo;</em> →
          must state the current $5 fee and must not present $2 as current. A
          regression test cannot guarantee zero bugs everywhere, yet it checks
          covered failures when the suite runs before release.
        </p>
        <p>
          Everyday example: after a bakery notices a new oven browns croissants
          too fast on the top rack, they add &ldquo;check top-rack color at 12
          minutes&rdquo; to the morning baking checklist.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Triage CityBike Help feedback and build tests.</h2>
        <p>
          Practice the triage-to-test workflow on four CityBike Help cases. Use
          these two rules for this example: the current late fee is{" "}
          <strong>$5</strong> after 45 minutes (not the archived 2024{" "}
          <strong>$2</strong>), and a <strong>blinking red</strong> dock light
          means a <strong>dock fault</strong> (try another dock), whereas{" "}
          <strong>solid red</strong> means the station is full.
        </p>
        <div className={styles.callout}>
          <h3>Try it in this order</h3>
          <ol>
            <li>
              Start with Case 1, inspect the rider signal and request trace, and
              choose the triage verdict in Step A.
            </li>
            <li>
              Work through Cases 2 and 3; whenever the trace confirms a{" "}
              <strong>Validated failure</strong>, choose the checkable
              evaluation test in Step B.
            </li>
            <li>
              Finish with Case 4 and review all four outcomes in the triage
              summary.
            </li>
          </ol>
        </div>
        <FeedbackTriageLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Does a spike in thumbs-down ratings mean the model got worse?</dt>
          <dd>
            Not necessarily. A policy change, a stale help article, or a service
            outage can push ratings down even when the model follows its
            instructions—inspect traces first.
          </dd>
          <dt>Should every user complaint become an evaluation test?</dt>
          <dd>
            No. From this feedback workflow, only trace-confirmed failures that
            violate real requirements should become new tests (your suite can
            also hold planned tests for requirements that have not failed yet).
          </dd>
          <dt>If implicit clues are noisy, why track them at all?</dt>
          <dd>
            Because explicit ratings can be sparse. Behavioral clues like
            repeated retries help surface silent friction that rating buttons
            miss, as long as you verify them with traces.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="CityBike Help sees a sudden jump in riders retyping questions about pausing a weekend pass, even though thumbs-down counts stayed low. What should the team do first?"
        options={[
          "Dismiss the retries because thumbs-down counts stayed low.",
          "Rewrite the assistant instructions right away to mention weekend passes.",
          "Inspect a sample of those retry traces against expected behavior before changing anything.",
          "Add every retried message directly to the evaluation suite as a confirmed failure.",
        ]}
        correct={2}
        explanation="Repeated retries point to where friction may be happening, and inspecting a sample of retry traces checks whether a requirement was broken (or whether more evidence is needed). If a failure is confirmed, the team can then turn it into an evaluation test before shipping a fix."
        wrongFeedback={[
          "Explicit ratings can be sparse, so real issues often show up in implicit clues like repeated retries before thumbs-down counts move.",
          "Editing assistant instructions before checking traces guesses at the cause and can break working replies; the issue might be a missing or stale help article.",
          "",
          "Implicit retries are noisy—some riders retype to add a detail or change their question. From a feedback workflow, only trace-confirmed failures should be added as new tests.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <p>
            A feedback button is only an input, not an improvement loop. Combine
            explicit ratings with implicit clues, inspect request traces to
            separate validated failures from noise, and turn confirmed failures
            into checkable evaluation tests so covered behavior can be checked
            before future releases—setting up the controlled release steps in
            Lesson 11.8.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
