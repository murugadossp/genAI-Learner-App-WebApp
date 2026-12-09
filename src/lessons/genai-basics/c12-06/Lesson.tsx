import Image from "next/image";
import explainabilityVsTransparencyImg from "./images/explainability-vs-transparency.webp";
import statedReasonAndProbesImg from "./images/stated-reason-and-probes.webp";
import modelCardVsSystemCardImg from "./images/model-card-vs-system-card.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ExplainabilityLab } from "./ExplainabilityLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.6"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Explainability and transparency"
      lead="When an AI system produces a surprising decision, a smooth written reason is not proof of what drove it—and documenting the system is a separate job from explaining one result. Learn how to test stated reasons with controlled input edits and read system documentation."
    >
      <section id="two-questions">
        <h2 tabIndex={-1}>
          Two different questions: one result vs. the whole system.
        </h2>
        <p>
          In this lesson we organize two closely related practices around the
          question each one helps answer for our example app:{" "}
          <strong>explainability</strong> (understanding why a specific result
          occurred or what input changes alter it) and{" "}
          <strong>transparency</strong> (documenting how a model or app was
          built, tested, constrained, and intended to be used). Along the way we
          will distinguish <strong>plausibility</strong> (how convincing a
          written rationale sounds) from <strong>faithfulness</strong> (how
          accurately it reflects what contributed to the output), test stated
          reasons with a <strong>probe</strong> (a controlled input-change
          test), and compare a <strong>model card</strong> (a short document
          describing an underlying learned model) with a{" "}
          <strong>system card</strong> (a document describing a deployed app
          built around a model).
        </p>
        <p>
          Our running example is <strong>RentCheck</strong>, a fictional
          apartment-screening app that sorts rental applications into{" "}
          <code>Approve</code>, <code>Review</code>, or <code>Decline</code>. In
          this fictional design, RentCheck combines a learned language model
          (which writes a recommendation and a short reason) with an app wrapper
          (an application form, a credit-lookup tool, policy rules, and a human
          reviewer queue).
        </p>
        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Explainability (our RentCheck focus)</h3>
            <p>
              <strong>Question:</strong> Why did this specific result occur, and
              what input change alters it?
            </p>
            <p>
              <strong>Typical evidence:</strong> A stated rationale checked
              against controlled probes or deeper internal inspection.
            </p>
          </div>
          <div className={styles.compareCard}>
            <h3>Transparency (our RentCheck focus)</h3>
            <p>
              <strong>Question:</strong> How was the model or app built, tested,
              constrained, and intended to be used?
            </p>
            <p>
              <strong>Typical evidence:</strong> Structured documentation such
              as model cards, system cards, and user disclosures.
            </p>
          </div>
        </div>
        <p>
          In broader standards—such as the NIST AI Risk Management Framework (AI
          RMF 1.0)—the terms have wider, overlapping roles: transparency covers
          what happened in a system, explainability covers how a decision was
          made, and interpretability covers why it was made or what it means in
          context. Separating &ldquo;why this result?&rdquo; from &ldquo;how was
          this system built and tested?&rdquo; is still a useful habit because
          neither replaces the other: a system document by itself rarely
          explains why one applicant was declined (even when it lists general
          rules), and probing one application cannot tell an auditor how the
          whole app was tested.
        </p>
        <figure className={styles.figure}>
          <Image
            src={explainabilityVsTransparencyImg}
            alt="Explainability vs. Transparency: left column shows Explainability asking Why this result? pointing to Stated reason + probe results; right column shows Transparency asking How was it built and used? pointing to Model and system cards. Bottom analogy compares a recipe and allergy card with why one dish burnt, with takeaways that explainability checks a result, transparency documents the system, and neither replaces the other."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Explainability and transparency answer different questions; a strong
            answer to one does not automatically supply the other.
          </figcaption>
        </figure>
        <p>
          Everyday example: a restaurant&apos;s recipe and allergy card is
          transparency—it documents ingredients and kitchen processes—while
          finding out why your specific plate came out burnt is explainability.
        </p>
      </section>

      <section id="fluent-vs-faithful">
        <h2 tabIndex={-1}>
          A fluent explanation is not always the real mechanism.
        </h2>
        <p>
          Language models can produce coherent, convincing text. That makes it
          easy to mistake <strong>plausibility</strong> (how logical a written
          rationale sounds to a human) for <strong>faithfulness</strong> (how
          accurately it describes what actually contributed to the output).
        </p>
        <p>
          Research on language models (including Turpin et al., 2023, and Lanham
          et al., 2023) shows that written rationales—even step-by-step{" "}
          <strong>chain of thought</strong> (written reasoning steps)—can act as{" "}
          <strong>post-hoc rationalization</strong>: a convincing justification
          that misstates or omits what actually influenced the answer, even when
          those words appear <em>before</em> the final answer on screen.
        </p>
        <div className={styles.exampleBox}>
          <p>
            <strong>In the running example (Maya&apos;s application):</strong>{" "}
            Maya lists <em>Time at current job: 2 months</em>,{" "}
            <em>Rental history: 6-month gap (2024)</em>,{" "}
            <em>Relocation note: Moved from another state</em>, and{" "}
            <em>Pet note: One small dog</em>.
          </p>
          <p>
            RentCheck outputs <code>Decline</code> and writes:{" "}
            <em>
              &ldquo;Declined because the applicant has only 2 months at their
              current job, which suggests unstable income.&rdquo;
            </em>{" "}
            That sounds completely plausible—so how do we check it?
          </p>
        </div>
        <p>
          One practical check is a <strong>probe</strong> (also called a{" "}
          <strong>counterfactual test</strong>): start from a{" "}
          <strong>baseline</strong> (the original, unchanged application), edit
          one field while holding every other field and test condition fixed,
          and compare the new output to the baseline. In this lesson, our
          RentCheck probes are <strong>end-to-end tests</strong> (they run the
          full RentCheck app—model, tools, and rules together—so an observed
          flip could come from the model, an app rule, or their interaction; by
          contrast, a <strong>model-only test</strong> would run the model
          separately from the app&apos;s rules and tools).
        </p>
        <ul>
          <li>
            <strong>Probe 1 (edit job tenure):</strong> Change{" "}
            <em>Time at current job</em> from <code>2 months</code> to{" "}
            <code>5 years</code>. RentCheck still outputs <code>Decline</code>{" "}
            and prints a brand-new fluent reason blaming the{" "}
            <code>6-month gap</code>. Job tenure could still have contributed if
            another factor was enough to keep <code>Decline</code>, and the
            written story shifted while the label stayed fixed.
          </li>
          <li>
            <strong>Probe 2 (edit rental history):</strong> Back from
            Maya&apos;s baseline, change <em>Rental history</em> to{" "}
            <code>Continuous 3-year lease</code>. Output stays{" "}
            <code>Decline</code>.
          </li>
          <li>
            <strong>Probe 3 (edit pet note):</strong> Back from Maya&apos;s
            baseline, change <em>Pet note</em> from <code>One small dog</code>{" "}
            to <code>No pets</code>. Output flips to <code>Approve</code>.
          </li>
        </ul>
        <p>
          What do these scripted fictional probes support? They test{" "}
          <strong>sensitivity</strong> (how much an output changes when a
          specific input changes): here, the stated reason (
          <code>2 months at current job</code>) alone does not account for the
          observed results, because editing it left <code>Decline</code>{" "}
          unchanged while editing an unmentioned field (<code>Pet note</code>)
          flipped this result. They do <strong>not</strong> inspect the
          model&apos;s internal <strong>weights</strong> (the learned numerical
          settings inside a neural network), prove that <code>Pet note</code> is
          the sole factor, or show whether the flip came from the model or a
          property pet-policy rule in the app wrapper.
        </p>
        <figure className={styles.figure}>
          <Image
            src={statedReasonAndProbesImg}
            alt="A Stated Reason and Two Probes: left baseline card shows Maya: Decline with Stated: 2-month job. Top rightward arrow labeled Edit job to 5 years leads to Still Decline and Job edit left label unchanged. Bottom rightward arrow labeled Edit pet to No pets leads to Flips to Approve and Pet edit changed result. Bottom cards show an analogy comparing a smooth story with testing what changes it, and takeaways that fluent text can rationalize, change one field from baseline, and probes test sensitivity rather than weights."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Starting from one fixed baseline and editing one field at a time
            tests sensitivity—without claiming to read internal model weights.
          </figcaption>
        </figure>
        <p>
          Input probing is a <strong>black-box test</strong>: it observes only
          inputs and outputs without inspecting internal weights or code. In
          addition, live generative models can vary across runs, so real teams
          often repeat probes across multiple runs. By contrast,{" "}
          <strong>white-box inspection</strong> examines internal model weights,{" "}
          <strong>activations</strong> (intermediate internal signals produced
          as the model processes an input), or code directly—useful in safety
          research, though much harder to scale to large deployed products.
        </p>
        <p>
          Everyday example: if a friend says they picked a movie for its
          director, that sounds plausible—yet if changing the showtime makes
          them switch movies while changing the director does not, the smooth
          story alone did not account for their choice.
        </p>
      </section>

      <section id="system-documentation">
        <h2 tabIndex={-1}>
          Document the system with model cards and system cards.
        </h2>
        <p>
          Even careful probes on Maya&apos;s application leave big questions
          unanswered: Who built RentCheck? What data trained its{" "}
          <strong>base model</strong> (also called the{" "}
          <strong>raw model</strong>—the underlying trained language model
          before an app wraps it)? How well does it perform across different
          groups? Does the app add a pet-policy filter or route{" "}
          <code>Review</code> cases to a human?
        </p>
        <p>
          Answering those system-level questions is the job of{" "}
          <strong>transparency documentation</strong>. Because a learned model
          is only one piece of a deployed app, teams commonly use two related
          document types—though exact labels and sections vary across providers:
        </p>
        <ul>
          <li>
            <strong>Model card</strong> (introduced by Mitchell et al., 2019):
            typically documents a specific underlying model—its intended uses
            and out-of-scope uses, a training data summary,{" "}
            <strong>evaluation metrics</strong> (test scores measuring
            performance, including <strong>group metrics</strong> broken down
            across different populations), and known model limitations.
          </li>
          <li>
            <strong>System card</strong> (widely used by AI labs for deployed
            products): can extend documentation beyond the raw model to the
            deployed app—covering <strong>prompts</strong> (written instructions
            given to the model), connected tools, policy filters, safety
            evaluations, <strong>monitoring</strong> (ongoing checks on live app
            behavior after release), and human-review workflows.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={modelCardVsSystemCardImg}
            alt="Model Card vs. System Card: top row shows Raw Model connected by a rightward arrow labeled Wrapped into app to Deployed App. Directly beneath Raw Model sits Model Card listing Training summary, Group metrics, and Model limits. Directly beneath Deployed App sits System Card listing Model + tools, Filters and prompts, and Human review and limits. Bottom analogy compares an engine spec sheet with a full car manual, with takeaways that model cards document the model, system cards can cover app safeguards, and cards document intended uses and limits."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Model cards document the underlying model; system cards can document
            how that model is wrapped into a deployed app with tools, filters,
            and human review.
          </figcaption>
        </figure>
        <div className={styles.callout}>
          <h3>What documentation does—and does not—do</h3>
          <p>
            Cards document intended uses, tests, safeguards, and known limits so
            teams and auditors can inspect them. Documentation by itself does
            not enforce safety and rarely explains a single user&apos;s outcome
            on its own; it works alongside probes, evaluations, and operational
            controls.
          </p>
        </div>
        <p>
          Everyday example: a medicine box insert lists active ingredients,
          tested age groups, and side-effect warnings (system documentation),
          while your doctor explains why they prescribed it for your specific
          symptom (explaining one decision).
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>
          Compare explanations, run probes, and check the cards.
        </h2>
        <p>
          Try the four RentCheck cases below in order to see what single-field
          probes can show, where probes stay inconclusive, and when you need
          model or system documentation instead.
        </p>
        <ol>
          <li>
            Start on <strong>Case 1 (Maya)</strong>: read the baseline reason,
            click each single-field edit to compare against baseline, then pick
            the supported conclusion.
          </li>
          <li>
            Move to <strong>Case 2 (Jordan)</strong> and{" "}
            <strong>Case 3 (Priya)</strong> to compare a consistent probe with
            an inconclusive one.
          </li>
          <li>
            Finish with <strong>Case 4 (Audit question)</strong> to choose the
            documentation excerpt that answers a system-level operational
            question.
          </li>
        </ol>
        <ExplainabilityLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl className={styles.qaList}>
          <div className={styles.qaItem}>
            <dt>
              If an AI shows step-by-step chain of thought, is that always
              faithful?
            </dt>
            <dd>
              No. Written reasoning steps can still be post-hoc rationalizations
              that omit a cue influencing the output, even when printed before
              the final answer.
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>
              If a vendor publishes a detailed system card, does that make every
              prediction explainable?
            </dt>
            <dd>
              No. A system card documents how the deployed system was built,
              tested, and wrapped—it rarely explains on its own why one specific
              user received a specific result (even when it documents general
              rules).
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>
              Does a passing input probe prove how the model works internally?
            </dt>
            <dd>
              No. Black-box probes show how outputs respond to specific edits on
              tested cases; they do not inspect internal weights or guarantee
              the same behavior on every unseen input.
            </dd>
          </div>
        </dl>
      </section>

      <Check
        id="check"
        question="In an end-to-end test of RentCheck, an application is labeled Decline with the written reason: 'Declined because the applicant has a 6-month rental gap.' You hold every other field fixed and edit the rental history to 'Continuous 3-year lease.' RentCheck still outputs Decline and writes a new reason blaming the applicant's move-in date. Which conclusion is best supported?"
        options={[
          "The first written reason is faithful because a 6-month rental gap is a plausible rental-screening concern.",
          "The vendor's model card will prove why this specific application was declined.",
          "Removing the rental gap was not enough to change Decline in this test—leaving open whether the gap contributed—and the new move-in-date reason is another unverified claim.",
          "The test proves the move-in date is the only reason the application was declined.",
        ]}
        correct={2}
        explanation="Editing the stated rental gap left Decline unchanged and produced a brand-new fluent reason. That leaves open whether the gap contributed alongside another factor, and treats the new move-in-date story as unverified. Optional follow-ups—such as probing the move-in date, reading system documentation for relevant rules, or checking a rule log—can help investigate further."
        wrongFeedback={[
          "Sounding reasonable to a human is plausibility, not faithfulness. Here, removing the stated 6-month gap still produced Decline.",
          "A model card documents the underlying model's training, evaluations, and limits—not why one specific application received Decline.",
          "",
          "You have not probed the move-in date yet. A new fluent reason printed after an edit is just another unverified claim, not proof of the sole cause.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p style={{ marginTop: 0 }}>
            <strong>Three habits for evaluating AI explanations:</strong>
          </p>
          <ul>
            <li>
              <strong>Keep the two questions distinct:</strong> explaining why a
              specific result occurred and documenting how a model or app was
              built, tested, and intended to be used serve different needs—and
              neither replaces the other.
            </li>
            <li>
              <strong>
                Test whether output changes match the stated reason:
              </strong>{" "}
              a plausible written rationale can still be a post-hoc
              rationalization—edit one field from a fixed baseline and read
              probe results cautiously.
            </li>
            <li>
              <strong>Check both model and system cards:</strong> model cards
              document the underlying model, while system cards can document
              tools, policy filters, human review, and known limits of the
              deployed app.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
