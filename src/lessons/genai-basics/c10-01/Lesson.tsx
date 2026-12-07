import Image from "next/image";
import three_tools_img from "./images/three-tools.webp";
import error_cost_img from "./images/error-cost.webp";
import baseline_img from "./images/baseline.webp";
import limits_img from "./images/limits.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { FitTest } from "./FitTest";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.1"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Does this problem need AI"
      lead="Before you choose a model, decide whether a model is needed. Rules, lookups and ordinary software are often better, cheaper and easier to check."
    >
      <section id="start">
        <h2 tabIndex={-1}>Start with the problem, not the model.</h2>
        <p>
          Think of a hammer. It is the right tool for nails and the wrong tool
          for screws. An AI model is also one tool, and it fits some jobs better
          than others.
        </p>
        <p>Begin with three questions about the user&apos;s problem:</p>
        <ul>
          <li>
            <strong>Problem:</strong> what does the user need done?
          </li>
          <li>
            <strong>Acceptable error:</strong> how often can the answer be
            wrong, and what happens when it is?
          </li>
          <li>
            <strong>Success:</strong> how will you know the result is good
            enough?
          </li>
        </ul>
        <p>
          For example, a team sorting messages by intent (what the customer
          wants, such as a refund or a delivery question) might aim for 9 in 10
          messages labelled correctly. A wrong guess to the general
          &ldquo;Other&rdquo; label might be acceptable, while a wrong refund,
          which pays money out, is not.
        </p>
        <p>
          The running example is a small online shop&apos;s support inbox. A
          message may need one step or several, and each step suits a different
          tool.
        </p>
      </section>

      <section id="three-tools">
        <h2 tabIndex={-1}>Rules, lookups and AI handle different inputs.</h2>
        <figure className={styles.figure}>
          <Image
            src={three_tools_img}
            alt="Three cards: Rules with if-then logic, where the same input gives the same answer; Lookup by exact key with order 4417 and an order record; and AI reading a parcel message."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Each tool and the kind of input it fits.
          </figcaption>
        </figure>
        <p>Three kinds of tool cover many product tasks:</p>
        <ul>
          <li>
            <strong>Rules:</strong> a person writes if-then logic. Given the
            same input, the answer is the same every time. The shop&apos;s
            return policy is a rule: non-sale items can be returned within the
            window on the order if they are unused.
          </li>
          <li>
            <strong>Lookup by exact key:</strong> the system finds one existing
            record using a unique identifier (an exact key), such as an order
            number. Finding order 4417 is a lookup. It is a special kind of
            rule, but it is worth naming because it is often the right answer.
          </li>
          <li>
            <strong>AI:</strong> a learned or generative model handles input
            that varies too much to list. A message such as &ldquo;my parcel
            looks squashed and the box is wet&rdquo; can be read by a model,
            even though no rule covers every way of writing it.
          </li>
        </ul>
        <p className="micro">
          &ldquo;AI&rdquo; here means a model that learns patterns or generates
          text. It does not mean every program that makes a decision.
        </p>
      </section>

      <section id="error-cost">
        <h2 tabIndex={-1}>Ask what one wrong answer costs.</h2>
        <figure className={styles.figure}>
          <Image
            src={error_cost_img}
            alt="Two cards: a similar product suggestion that is cheap, visible and easy to ignore, and an automatic refund sent to the wrong customer that is costly and hard to undo."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Cheap, visible errors compared with costly errors that are hard to
            undo.
          </figcaption>
        </figure>
        <p>Accuracy alone does not decide the choice. Ask four questions:</p>
        <ul>
          <li>What does one wrong answer cost?</li>
          <li>How often will it be wrong?</li>
          <li>Will you notice the error?</li>
          <li>Can it be undone?</li>
        </ul>
        <p>
          Two examples in the shop show the difference. A suggestion of a
          similar product that is slightly off is cheap, visible and easy to
          ignore. An automatic refund sent to the wrong customer is costly and
          hard to undo, even if the model is right most of the time.
        </p>
        <p>
          Outside the shop, a travel app that suggests a slightly wrong bus stop
          is a small problem. A wrong medicine dose can cause serious harm, so a
          suggestion like that needs a qualified person to check it.
        </p>
      </section>

      <section id="fit-test">
        <h2 tabIndex={-1}>Try the fit test.</h2>
        <p>
          Answer the four questions for one task in the shop inbox. The result
          suggests a starting tool. It is a simplified teaching rule. It does
          not estimate how often errors will happen, so treat it as a prompt for
          thinking rather than a verdict.
        </p>
        <FitTest />
      </section>

      <section id="baseline">
        <h2 tabIndex={-1}>Compare with the simplest version first.</h2>
        <figure className={styles.figure}>
          <Image
            src={baseline_img}
            alt="Three steps with arrows: Baseline as a keyword list, then Measure against success criteria, then Add a model only if it earns its place."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Baseline first, then measure, then add a model only if it earns its
            place.
          </figcaption>
        </figure>
        <p>
          Before you build a model, build the simplest version that could work
          and measure it. This is the <strong>baseline</strong>. It might be a
          keyword list, a set of rules or a person following a checklist.
        </p>
        <p>
          A model earns its place when its benefit justifies its cost, its
          maintenance and its new risks, measured against your success criteria.
          Everyday example: a school timetable app that searches a fixed list of
          lessons needs no AI at all.
        </p>
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>AI brings risks you must plan for.</h2>
        <figure className={styles.figure}>
          <Image
            src={limits_img}
            alt="Four steps with arrows: test on realistic examples, watch what it gets wrong, a person reviews costly cases, and a fallback sends cases to a support agent."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            The four checks: test, watch, review and fall back.
          </figcaption>
        </figure>
        <p>
          A model can give a wrong answer that looks confident. Its mistakes can
          be harder to predict than a rule&apos;s. If you use AI, plan for
          checks: test it on realistic examples, watch what it gets wrong, have
          a person review costly cases and have a fallback, such as sending an
          unclear message to a support agent.
        </p>
        <p>
          These risks do not mean AI is always wrong. They mean it needs at
          least the same care a rule would need, plus checks for failures
          specific to the model. Test both approaches on realistic cases.
        </p>
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>Is AI always the modern choice?</dt>
          <dd>No. A rule or a lookup is often simpler and safer.</dd>
          <dt>Does a rule count as AI?</dt>
          <dd>
            In this lesson, a rule is a separate tool. Some textbooks count rule
            systems as AI, so check the definition your team uses.
          </dd>
          <dt>What if I am not sure?</dt>
          <dd>Build the baseline first, then compare.</dd>
        </dl>
      </section>

      <Check
        id="check"
        question="The shop's order records store each order's latest shipment status under its order number. A customer writes: 'Where is order 4417?' Which tool fits best?"
        options={[
          "An AI chatbot that guesses the order status from the message",
          "A lookup of order records by order number",
          "A set of rules that decides refunds",
          "A person reading every message, with no system at all",
        ]}
        correct={1}
        explanation="The order number is an exact key, so a lookup of the stored records returns the latest recorded status. A chatbot working from the message alone could only guess, and a refund rule checks policy, not shipment status."
        wrongFeedback={[
          "A chatbot reads the message and may guess. The status is already stored under the order number, so a guess adds risk and no benefit.",
          "",
          "This rule checks refund eligibility. The customer is asking for the shipment status, which a refund rule does not hold.",
          "A person could look it up, but the order number lets the system find the stored status directly.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>Start with the user problem, acceptable error and success.</li>
          <li>
            Use rules for written policies, lookup by exact key, AI for varied
            input.
          </li>
          <li>Ask what one wrong answer costs, and whether you can undo it.</li>
          <li>Build the simplest baseline before any model.</li>
        </ul>
      </section>
    </LessonFrame>
  );
}
