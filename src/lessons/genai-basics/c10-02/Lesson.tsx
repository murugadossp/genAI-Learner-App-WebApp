import Image from "next/image";
import test_set_img from "./images/test-set.webp";
import same_rules_img from "./images/same-rules.webp";
import cost_img from "./images/cost.webp";
import repeat_limits_img from "./images/repeat-limits.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { GateLab } from "./GateLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.2"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Choosing a model and a baseline"
      lead="A model is a candidate, not an answer. Compare it with a simple baseline, on your own test cases, with clear limits for quality, cost and speed."
    >
      <section id="baseline">
        <h2 tabIndex={-1}>Start with the simplest method that works.</h2>
        <p>
          A <strong>baseline</strong> is a simple reference method that you
          measure other choices against: a keyword list, a set of rules, or a
          small model. Every other choice is judged against it.
        </p>
        <p>
          Everyday example: a cheap, reliable bicycle may be the right choice
          for a short trip. A car is not better just because it is bigger.
        </p>
        <p>
          The running example is a shop&apos;s message sorter. Each incoming
          message gets one label: <strong>Delivery</strong>,{" "}
          <strong>Refund</strong> or <strong>Other</strong>. The baseline is a
          keyword rule: a message with the word &ldquo;refund&rdquo; gets the
          Refund label. When a message fits two labels, the team&apos;s rule is
          that Refund wins, so a parcel that never arrived and asks for money
          back is a Refund. A message that says &ldquo;I want my money
          back&rdquo; has no keyword, so the rule gives it Other, even though
          the team would label it Refund. Messages with delivery words get
          Delivery, and anything else gets Other.
        </p>
      </section>

      <section id="test-set">
        <h2 tabIndex={-1}>Write the test set before you look at any model.</h2>
        <figure className={styles.figure}>
          <Image
            src={test_set_img}
            alt="A test set card lists real messages, hard cases on purpose and correct answers. An arrow leads to a held-out part, shown as a sealed envelope for the final check only."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The test set, and its held-out part kept for the final check.
          </figcaption>
        </figure>
        <p>
          An <strong>evaluation set</strong> (or test set) is a list of
          representative inputs, each with the correct answer or a written
          scoring rule. Build it before you test models, so the set does not
          favour the model you already like.
        </p>
        <ul>
          <li>Use real messages, made anonymous where needed.</li>
          <li>
            Include hard cases on purpose: unclear messages, long messages, and
            other languages.
          </li>
          <li>
            Keep a <strong>held-out</strong> part you do not use while you tune
            prompts (the instructions sent with each message) or compare
            candidates, for a final honest check.
          </li>
        </ul>
        <p>
          As a rough rule of thumb, about a hundred well-chosen examples can
          reveal specific failures quickly. A representative sample is needed to
          estimate everyday accuracy, so keep naturally occurring hard cases in
          it, and report deliberately added hard cases separately.
        </p>
      </section>

      <section id="same-rules">
        <h2 tabIndex={-1}>Give every candidate the same test and rules.</h2>
        <figure className={styles.figure}>
          <Image
            src={same_rules_img}
            alt="One shared test set feeds three candidates, each marked Same scoring: the keyword rules baseline, a small model and a large model."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            One test set and the same scoring for every candidate.
          </figcaption>
        </figure>
        <p>
          Run the baseline and each model on the same messages, with the same
          scoring. Give each model a fair prompt, since a prompt written for one
          model can make another look worse than it is.
        </p>
        <p>
          Models can give different answers on repeated runs. Run each message
          more than once when results vary, and report the spread, not one lucky
          run. Do not use the held-out messages until you have chosen your final
          candidate.
        </p>
      </section>

      <section id="cost">
        <h2 tabIndex={-1}>Measure cost per accepted message.</h2>
        <figure className={styles.figure}>
          <Image
            src={cost_img}
            alt="Model calls, retries and human review add up to total cost, which is divided by messages handled correctly to give cost per accepted message."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Total cost divided by messages handled correctly.
          </figcaption>
        </figure>
        <p>
          Price per token (a token is a small chunk of text the model reads or
          writes) is only one part of the cost. Count retries, human review and
          any message that had to be handled again. The useful number is the
          total cost of all handling, including failed attempts, divided by the
          number of messages handled correctly.
        </p>
        <p>
          Everyday example: the cheapest flight that lands at the wrong airport
          is not cheap once you pay for the taxi.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Try the gates.</h2>
        <p>
          A <strong>gate</strong> is a hard limit that a candidate must pass,
          such as a minimum accuracy. Set the gates first. Then, under this
          lesson&apos;s shop rule, choose the cheapest candidate that passes all
          of them. A candidate that fails a gate is out, however good its other
          numbers are.
        </p>
        <ol>
          <li>Pick a minimum accuracy.</li>
          <li>Pick a maximum cost per 1,000 accepted messages.</li>
          <li>Read the result table: find which candidate fails which gate.</li>
          <li>Change one gate and see whether the answer changes.</li>
        </ol>
        <GateLab />
      </section>

      <section id="repeat-limits">
        <h2 tabIndex={-1}>Single results can mislead.</h2>
        <figure className={styles.figure}>
          <Image
            src={repeat_limits_img}
            alt="Two ranges across repeated runs, one per candidate, each with its own score dot. A bracket spans only the gap between the two scores, with the label Gap inside spread: run more."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A gap between scores inside the spread of repeated runs needs more
            runs.
          </figcaption>
        </figure>
        <p>
          If two candidates differ by less than the spread you see between
          repeated runs, that gap calls for caution. Run more repeats, or add
          cases, before picking a winner. Public leaderboards score each model
          on their own tasks, so use them to shortlist, not to decide: your
          messages are the test that counts.
        </p>
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Is a bigger model always better?</dt>
          <dd>
            No. It may be too slow, too costly or no more accurate on your
            messages.
          </dd>
          <dt>Why build a test set before the models?</dt>
          <dd>
            Otherwise the test can quietly favour whichever model you looked at
            first.
          </dd>
          <dt>Why keep a held-out set?</dt>
          <dd>
            It gives a final check you did not use while tuning prompts or
            choosing between candidates.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="On the same 100 test messages, the keyword baseline gets 86 right and costs nothing per message. A large model gets 93 right but costs far more per message. The team's gate is at least 90 right, and a small cost limit. Which choice follows the method?"
        options={[
          "Pick the large model, because it is the most accurate",
          "Keep the baseline without testing anything else",
          "Test candidates against the gates, then choose the cheapest one that passes all of them",
          "Ship whichever model responds fastest, whatever its accuracy",
        ]}
        correct={2}
        explanation="Set the gates first, then choose the cheapest candidate that passes them all. The baseline fails the accuracy gate, and the large model may fail the cost limit."
        wrongFeedback={[
          "Accuracy is only one gate. A model that fails the cost limit is out, however accurate it is.",
          "The baseline got 86 right and needed 90, so keeping it would ignore a failed accuracy requirement.",
          "",
          "Speed is only one measure. A fast model that misses the accuracy gate is not acceptable.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>Start with a baseline you can measure.</li>
          <li>Write the evaluation set before you look at models.</li>
          <li>
            Set hard gates first, then pick the cheapest candidate that passes
            them, under the shop rule in this lesson.
          </li>
          <li>
            Count the cost of accepted work, not only the price per token.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
