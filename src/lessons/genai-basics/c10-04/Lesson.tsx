import Image from "next/image";
import whatChangesImg from "./images/what-changes.webp";
import regressionsImg from "./images/regressions.webp";
import beforeAfterImg from "./images/before-after-check.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { BeforeAfterLab } from "./BeforeAfterLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.4"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Fine-tuning and adaptation fundamentals"
      lead="Fine-tuning can make a model better match the style or behaviour you want, but the same update can also make it worse on other requests. Before shipping a fine-tuned model, compare it against the starting model on both kinds of requests."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>What adaptation changes, and what can break.</h2>
        <p>
          In Lesson 7.4 you saw how a model can be adapted on new examples. Here
          is the vocabulary we will use throughout this lesson:
        </p>
        <ul>
          <li>
            <strong>Base model:</strong> the general-purpose model you start
            from before training it on your own examples.
          </li>
          <li>
            <strong>Adaptation and fine-tuning:</strong> adaptation means
            adjusting a model for your needs. In this lesson we focus on{" "}
            <strong>fine-tuning</strong>—training the base model&apos;s internal
            numbers (called <strong>parameters</strong>), or a small trained
            add-on attached to the base model (called an{" "}
            <strong>adapter</strong>, as in Lesson 7.4), on past example
            requests and replies to produce an <strong>adapted model</strong>.
          </li>
          <li>
            <strong>Target cases:</strong> the kinds of requests you trained the
            model to handle better.
          </li>
          <li>
            <strong>Non-target cases:</strong> other requests the model may
            still receive—such as privacy refusals, formatting instructions,
            urgent escalations, or general help.
          </li>
          <li>
            <strong>Regression:</strong> a case that met the requirement before
            fine-tuning and fails or gets worse after fine-tuning.
          </li>
          <li>
            <strong>Before-and-after check:</strong> comparing the base model
            and the adapted model side by side on the same separate test
            requests across both target and non-target groups.
          </li>
        </ul>
      </section>

      <section id="what-changes">
        <h2 tabIndex={-1}>
          Fine-tuning shifts behaviour patterns, not just one reply.
        </h2>
        <figure className={styles.figure}>
          <Image
            src={whatChangesImg}
            alt="Diagram titled How fine-tuning adapts a model showing Base model and Past training examples flowing left to right into Fine-tuning and producing an Adapted model, with a coaching analogy saying coaching a player with taped game clips shapes how they play next time, and three key takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Fine-tuning takes a base model and past training examples and
            produces a new adapted model.
          </figcaption>
        </figure>
        <p>
          When you fine-tune a base model on past training examples, the
          training updates how the model chooses words across future requests.
          It does not edit one single answer in isolation—it shifts the
          model&apos;s behaviour toward the patterns in those examples.
        </p>
        <div className={styles.exampleBox}>
          <strong>In our running example:</strong>
          <p>
            A parcel delivery helpdesk starts from a base model that writes
            long, formal status emails. The team fine-tunes it on past training
            examples of short, friendly two-sentence delivery-status replies so
            it matches the company&apos;s house style.
          </p>
        </div>
        <p>
          Think of coaching a player with taped game clips: the clips shape how
          they react next time on the field, not just one scripted play. The
          analogy is loose—fine-tuning updates parameters rather than human
          memory—but the practical takeaway is similar: the patterns in your
          examples carry forward into new requests.
        </p>
      </section>

      <section id="regressions">
        <h2 tabIndex={-1}>Why fine-tuning can harm other cases.</h2>
        <figure className={styles.figure}>
          <Image
            src={regressionsImg}
            alt="Diagram titled A regression on a non-target case showing Damaged medical parcel flowing left to right to Base model before which outputs Offers escalation, and to Adapted model after which outputs Omits escalation, with a cook analogy saying practising only fast lunch orders can make a cook rush a special dinner, and three key takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The same urgent request can pass on the base model and fail after
            fine-tuning on narrow examples.
          </figcaption>
        </figure>
        <p>
          A common misconception is that fine-tuning only helps. In practice,
          when your training examples all share one narrow style or task, the
          adapted model can over-apply that pattern to requests where it does
          not fit.
        </p>
        <p>
          In our parcel helpdesk example, training only on short, cheerful
          status replies can weaken three other behaviours the base model
          already handled well:
        </p>
        <ul>
          <li>
            <strong>Privacy refusals:</strong> a habit of giving helpful status
            answers can override refusing to share another customer&apos;s
            private address.
          </li>
          <li>
            <strong>Format instructions:</strong> a strong two-sentence reply
            habit can cause the model to ignore an internal request for a
            3-bullet log.
          </li>
          <li>
            <strong>Urgent escalations:</strong> a routine reply habit can
            replace required specialist escalation on a damaged medical parcel.
          </li>
        </ul>
        <p>
          Outside parcel delivery, imagine a proofreading tool fine-tuned only
          on casual social-media posts: it may start rewriting formal legal
          notices in casual slang. When general skills drop after narrow
          training, practitioners often call it a{" "}
          <strong>capability regression</strong> (or{" "}
          <em>catastrophic forgetting</em> in severe cases).
        </p>
      </section>

      <section id="two-part-check">
        <h2 tabIndex={-1}>
          Check before and after on both target and non-target cases.
        </h2>
        <figure className={styles.figure}>
          <Image
            src={beforeAfterImg}
            alt="Diagram titled Check before and after by group showing Separate test requests containing Target cases and Non-target cases flowing left to right to both Base model and Adapted model, whose replies merge into one Compare both replies step showing the parcel example outcomes Target improved and Non-target mixed, with a mechanic analogy saying a mechanic tests the brakes after tuning the engine, not just top speed, and three key takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Run both models on the same separate test requests and inspect
            target and non-target groups separately.
          </figcaption>
        </figure>
        <p>
          Testing only target cases—or looking at one combined average score—can
          hide regressions. A big gain on routine status replies can mask a
          serious failure on privacy refusals or urgent escalations.
        </p>
        <p>A fair before-and-after check follows three rules:</p>
        <ol>
          <li>
            <strong>Keep test requests separate from training examples:</strong>{" "}
            re-testing on training examples only checks what the model already
            saw.
          </li>
          <li>
            <strong>Hold the test conditions steady:</strong> give both the base
            model and the adapted model the exact same request, supporting
            information, and response instructions.
          </li>
          <li>
            <strong>Inspect results by group of cases:</strong> review target
            cases and non-target cases (privacy, formatting, escalations, and
            general help) separately so gains in one group do not hide losses in
            another.
          </li>
        </ol>
        <p>
          Think of a mechanic tuning a car&apos;s engine: before handing back
          the keys, they also test the brakes and steering, not just top speed.
          Teams also work to reduce regressions during training by cleaning
          noisy examples and mixing in general and refusal examples alongside
          target examples—and they keep the base model on hand to compare
          against or fall back to if a check fails.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Inspect before-and-after cases.</h2>
        <p>
          Compare the parcel helpdesk&apos;s base model (before) and adapted
          model (after) across five separate test requests. Try it in this
          order:
        </p>
        <ol>
          <li>
            Start with <strong>1. Routine status</strong> (the target case),
            compare both replies against the criterion, and record your verdict.
          </li>
          <li>
            Inspect <strong>2. Private address</strong>,{" "}
            <strong>3. 3-bullet log</strong>, and{" "}
            <strong>4. Missing passport</strong> to see how the adapted model
            behaves on privacy rules, formatting instructions, and urgent
            escalations.
          </li>
          <li>
            Finish with <strong>5. Redirect parcel</strong>, then compare the
            Target and Non-target group summaries below the panel.
          </li>
        </ol>
        <BeforeAfterLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            If target-case scores go up after fine-tuning, is the adapted model
            ready to ship?
          </dt>
          <dd>
            No. A gain on target cases does not tell you whether privacy
            refusals, formatting instructions, or urgent escalations got worse.
          </dd>
          <dt>
            Does using a small adapter (Lesson 7.4) prevent all regressions?
          </dt>
          <dd>
            No. Even when a model is adapted with a small adapter instead of
            updating every parameter, it can still give worse replies on some
            requests.
          </dd>
          <dt>How do teams reduce regressions, and how do they catch them?</dt>
          <dd>
            To reduce regressions during training, teams clean noisy examples
            and mix general and refusal examples alongside target examples. To
            catch regressions before shipping, they run before-and-after checks
            on separate target and non-target test requests.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A team fine-tunes a base model on past short, friendly return-policy replies, and the adapted model improves on separate return-reply test requests. Which comparison checks whether adaptation harmed other kinds of requests?"
        options={[
          "Compare the base model and the adapted model side by side on the same separate non-target requests, such as privacy refusals, formatting requests, and urgent escalations.",
          "Review the adapted model's replies on separate non-target requests on their own, without running the base model on those same requests.",
          "Compare the base model and the adapted model side by side on a larger set of separate return-policy test requests.",
          "Compare the base model and the adapted model on the same separate non-target requests, but add extra safety and formatting instructions only for the adapted model.",
        ]}
        correct={0}
        explanation="Running both models under the same instructions on the same separate non-target requests shows what worked before fine-tuning and what regressed after."
        wrongFeedback={[
          "",
          "Without the base model's replies on the same requests, you cannot tell whether a failure was newly caused by fine-tuning or already existed before adaptation.",
          "Testing more return-policy requests only checks the target task; regressions on privacy refusals, formatting instructions, or urgent escalations stay unchecked.",
          "Changing the instructions for only one model makes the comparison unfair, so you cannot tell whether any difference came from fine-tuning or from the extra instructions.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <p>
            <strong>Fine-tuning does not only help.</strong> Training on narrow
            examples can improve your target style or behaviour while quietly
            harming other requests like privacy refusals, formatting
            instructions, or urgent escalations.
          </p>
          <p>
            Always run a before-and-after check on the same separate test
            requests—covering both target and non-target groups—before replacing
            your base model.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
