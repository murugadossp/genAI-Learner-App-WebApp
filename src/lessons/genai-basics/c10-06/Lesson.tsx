import Image from "next/image";
import demo_vs_criteria_img from "./images/demo-vs-criteria.webp";
import four_criteria_img from "./images/four-criteria.webp";
import impact_escalation_img from "./images/impact-escalation.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { GoalRewriterLab } from "./GoalRewriterLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="10.6"
      chapter={{ label: "Designing AI Features", href: "/course/chapter-10" }}
      title="Defining quality and success criteria"
      lead="A smooth demo shows that an AI feature can work once on chosen inputs. Real readiness requires turning a vague goal into checkable rules for what it handles, how serious mistakes are, which errors fail, and how to hand off."
    >
      <section id="demo-trap">
        <h2 tabIndex={-1}>A working demo is not an evaluation.</h2>
        <p>
          In this lesson you will turn a vague feature goal into four checkable
          rules (also called <strong>criteria</strong>):{" "}
          <strong>coverage</strong> (what it handles alone),{" "}
          <strong>user impact</strong> (harm if wrong),{" "}
          <strong>acceptable error</strong> (which flaws pass or fail), and{" "}
          <strong>escalation</strong> (how it hands off).
        </p>
        <p>
          Our running example is a dental clinic&apos;s appointment-message
          assistant. Patients text the clinic with short questions, and the
          team&apos;s starting goal is vague: &ldquo;Give patients fast, helpful
          replies.&rdquo;
        </p>
        <p>
          Suppose the team tries three clean <strong>happy-path</strong>{" "}
          questions (simple examples chosen to show the feature working
          smoothly): opening hours, parking, and moving a cleaning. All three
          replies look great, but that demo only proves the feature can work on
          those chosen inputs.
        </p>
        <figure className={styles.figure}>
          <Image
            src={demo_vs_criteria_img}
            alt="Demo versus evaluation: on the left, a Demo checks three routine questions—Hours?, Parking?, Reschedule?—and Looks great. On the right, an Evaluation tests varied messages—Messy typo, Wrong date, Urgent pain—Checked against criteria, and Catches real failures."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A demo checks chosen happy paths; an evaluation checks varied
            messages against explicit criteria.
          </figcaption>
        </figure>
        <p>
          Real patients send messy typos, ask about dates that do not exist, or
          report sudden pain. Everyday example: starting a car in a sunny
          driveway does not prove its brakes work in the rain.
        </p>
      </section>

      <section id="four-parts">
        <h2 tabIndex={-1}>Turn a vague goal into four checkable rules.</h2>
        <p>
          &ldquo;Fast, helpful replies&rdquo; sounds nice, but two reviewers can
          read it in opposite ways. Replace a vague goal by answering four
          distinct questions:
        </p>
        <ul>
          <li>
            <strong>Coverage</strong> (which requests may the assistant answer
            on its own?): In our clinic example, routine hours, parking, and
            cleaning-reschedule requests are in scope; clinical symptoms and
            billing disputes are out of scope. Everyday example: a school front
            desk answers bell-schedule questions on its own, while medical
            questions go to the nurse.
          </li>
          <li>
            <strong>User impact</strong> (what happens to the person if the
            answer is wrong?): Slightly stiff wording on a parking note causes
            minor friction, while telling a patient with jaw swelling and fever
            to wait a week risks real health harm. Everyday example: misspelling
            a guest&apos;s name on a restaurant waitlist is minor; missing a
            severe nut allergy is high impact.
          </li>
          <li>
            <strong>Acceptable error</strong> (which minor flaws can still pass,
            and which mistakes are <strong>hard failures</strong> that must not
            pass?): In this clinic&apos;s rule, slightly stiff wording can pass
            if the opening time is right, while inventing an appointment slot or
            giving medical advice is a hard failure. Everyday example: a library
            sign with a small punctuation slip still works; listing the wrong
            closing time locks people out.
          </li>
          <li>
            <strong>Escalation</strong> (what safe <strong>handoff</strong> must
            happen when a request is out of scope or unclear?): Keep the
            patient&apos;s original message so they do not repeat themselves,
            and send them to a clear next step rather than guessing. Everyday
            example: when a customer asks a store kiosk about a damaged item, it
            prints a help ticket and directs them to the returns counter.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={four_criteria_img}
            alt="Vague goal Fast, helpful replies branches into four cards: Coverage for What it handles alone, User impact for Harm if wrong, Acceptable error for Pass versus hard fail, and Escalation for Safe handoff path."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Four distinct questions turn one vague goal into checkable rules.
          </figcaption>
        </figure>
        <p>
          In real projects, user impact and acceptable error are closely linked:
          higher impact lowers the errors you can accept, even though each
          answers its own question.
        </p>
      </section>

      <section id="error-and-escalation">
        <h2 tabIndex={-1}>
          Match acceptable error and escalation to user impact.
        </h2>
        <p>
          Not every mistake carries the same cost, so one single error rule
          rarely fits an entire feature. Tie the error bar and the handoff path
          directly to user impact.
        </p>
        <figure className={styles.figure}>
          <Image
            src={impact_escalation_img}
            alt="Two horizontal tracks: Low impact goes from Routine hours to Minor phrasing flaw to Can still pass. High impact goes from Urgent pain to Wrong advice harms to Escalate safely."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Low-impact flaws can sometimes pass; high-impact cases need hard
            failure rules and safe escalation.
          </figcaption>
        </figure>
        <p>
          Watch out for a <strong>silent error</strong>: a mistake that goes
          unnoticed by both the user and the system right away. Fluent, polite
          wording can help hide a silent error, such as a friendly reply that
          quotes the wrong clinic hours or confirms a slot that was never
          booked.
        </p>
        <p>
          A safe <strong>escalation</strong> is not a dead end. In our fictional
          clinic, urgent symptoms trigger a front-desk callback during clinic
          hours while keeping the patient&apos;s message, and after hours the
          assistant shows the urgent care phone line and emergency instructions
          so patients have an immediate next step when reception is closed.
        </p>
        <p>
          Everyday example: a typo on a café&apos;s daily special board is low
          impact and easy to shrug off. Leaving peanuts off an allergy label is
          high impact and calls for a hard stop before serving.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Rewrite an underspecified goal.</h2>
        <p>
          Before you try the lab, see how one vague phrase becomes checkable.
          Plain analogy: telling a helper &ldquo;pack well&rdquo; leaves room to
          guess, while &ldquo;pack rain gear and check the forecast&rdquo; can
          be verified. In feature design, &ldquo;be helpful&rdquo; becomes
          explicit rules for scope, harm, hard failures, and handoff.
        </p>
        <div className={styles.callout}>
          <h3>Fictional clinic facts for this exercise</h3>
          <ul>
            <li>
              <strong>In scope to answer alone:</strong> opening hours, parking
              directions, and requests to reschedule a routine cleaning.
            </li>
            <li>
              <strong>Out of scope:</strong> clinical or medical advice, urgent
              symptoms (such as jaw swelling and fever), and billing disputes.
            </li>
            <li>
              <strong>Escalation paths:</strong> route out-of-scope or unclear
              messages to reception while keeping the patient&apos;s text, flag
              urgent symptoms for a callback during hours, and show the urgent
              care phone line and emergency instructions when staff are away.
            </li>
          </ul>
        </div>
        <p>Try it in this order:</p>
        <ol>
          <li>
            Start on <strong>1. Coverage</strong> and test each rewrite against
            the two clinic messages.
          </li>
          <li>
            Move through <strong>2. User impact</strong>,{" "}
            <strong>3. Acceptable error</strong>, and{" "}
            <strong>4. Escalation</strong> in order.
          </li>
          <li>
            Check <strong>Your rewritten clinic goal</strong> at the bottom to
            see all four clear rules assembled together.
          </li>
        </ol>
        <GoalRewriterLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            If ten demo messages look great, is the feature ready to launch?
          </dt>
          <dd>
            No. Ten chosen demo messages show it can work on happy paths, not
            how it behaves against explicit coverage, error, and escalation
            rules on varied real traffic.
          </dd>
          <dt>
            Does &ldquo;acceptable error&rdquo; mean accepting any mistake?
          </dt>
          <dd>
            No. It means naming which minor flaws can still pass and which
            high-impact mistakes count as hard failures.
          </dd>
          <dt>When the assistant escalates to a person, did it fail?</dt>
          <dd>
            No. Handing an out-of-scope or unclear message to a clear next step
            instead of guessing is part of succeeding safely.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A dental clinic checks its new message assistant by trying five easy questions about opening hours and parking and judging them by feel. All five replies sound polite and look right, so the team wants to launch it for all patient messages. What is still missing before launch?"
        options={[
          "Longer instructions telling the assistant to sound even friendlier on every reply",
          "Running the same five opening-hours and parking questions ten more times to be sure",
          "A bigger model so the assistant can answer urgent symptom questions on its own",
          "Observable pass-and-fail rules for what the assistant should handle alone, which mistakes are unacceptable, and how to hand off the rest",
        ]}
        correct={3}
        explanation="Five routine replies that look right only show performance on those five cases. Before launch, the team needs observable rules for what the assistant handles alone (coverage), how serious mistakes are (user impact), which errors fail (acceptable error), and how to hand off the rest (escalation) across varied messages."
        wrongFeedback={[
          "Friendlier wording does not define which messages are out of scope, which mistakes are unacceptable, or how urgent cases should be handed off.",
          "Repeating the same five opening-hours and parking questions still only tests those five cases and leaves other message types, harm levels, and handoff rules undefined.",
          "A bigger model can still make mistakes; urgent symptom questions are high-impact cases that need clear scope limits and safe escalation rather than guessing.",
          "",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <ul>
          <li>
            A demo shows that a feature can work on chosen inputs; it is not an
            evaluation of real-world quality.
          </li>
          <li>
            Replace vague goals with four checkable rules: coverage, user
            impact, acceptable error, and escalation.
          </li>
          <li>
            Higher user impact calls for stricter failure rules and watchfulness
            for silent errors hidden behind polite wording.
          </li>
          <li>
            Safe escalation preserves the user&apos;s message and gives a clear
            next step, including a fallback when staff are away.
          </li>
        </ul>
      </section>
    </LessonFrame>
  );
}
