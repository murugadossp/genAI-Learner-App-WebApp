import Image from "next/image";
import compression_overview_img from "./images/compression-overview.webp";
import quantisation_precision_img from "./images/quantisation-precision.webp";
import distillation_flow_img from "./images/distillation-flow.webp";
import re_evaluation_gate_img from "./images/re-evaluation-gate.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { CompressionLab } from "./CompressionLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="11.3"
      chapter={{ label: "Operating AI Systems", href: "/course/chapter-11" }}
      title="Model compression and re-evaluation"
      lead="Shrinking a model can cut memory use and serving costs, but it is not like zipping a file. Compressed models can quietly shift their outputs on strict formats or edge-case rules, so every compressed candidate needs a fresh task check before shipping."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Why smaller models need fresh checks.</h2>
        <p>
          <strong>Model compression</strong> shrinks an original full-size{" "}
          <strong>baseline</strong> model so it uses less memory and compute.
          Two common methods are <strong>quantisation</strong> (storing learned
          numbers with fewer bits) and <strong>distillation</strong> (training a
          smaller student model from a larger teacher). Unlike lossless file
          zipping, compressing a model&apos;s <strong>weights</strong> (its
          learned numbers, also called <strong>parameters</strong>) changes how
          it computes replies, so its outputs and <strong>latency</strong>{" "}
          (reply time) must be checked fresh.
        </p>
        <p>
          In this lesson, we follow one running example: a{" "}
          <strong>Refund Desk Ticket Triage Helper</strong>. It reads a short
          customer message and returns a machine-readable <strong>JSON</strong>{" "}
          reply (a structured key-value text format) with three fields so
          downstream software can route the ticket automatically —you only read
          the displayed replies, with no coding required.
        </p>
        <figure className={styles.figure}>
          <Image
            src={compression_overview_img}
            alt="Left-to-right flow from Full-size baseline into Compress (Quantisation and Distillation) to Smaller candidate and Fresh check (Latency and memory, Task quality), with an analogy comparing compression to condensing a wall map into a pocket guide."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Compressing a model creates a new candidate whose latency, memory,
            and task quality must be verified fresh. The pocket-map analogy
            illustrates trading detail for compactness, not serving speed.
          </figcaption>
        </figure>
        <div className={styles.exampleBox}>
          <p>
            <strong>Refund Desk triage policy (running example):</strong>
          </p>
          <p>
            • <strong>category:</strong> checked in precedence order —{" "}
            <code>&quot;billing&quot;</code> (any charge, invoice, duplicate
            charge, or subscription renewal; takes precedence over refund),{" "}
            <code>&quot;shipping&quot;</code> (missing, delayed, or empty-box
            delivery), or <code>&quot;refund&quot;</code> (damaged or unwanted
            item return with no billing or shipping issue).
          </p>
          <p>
            • <strong>order_id:</strong> the order number text (such as{" "}
            <code>&quot;4821&quot;</code>), or <code>null</code> (meaning no
            order number is present).
          </p>
          <p>
            • <strong>needs_human:</strong> a <code>true</code>/
            <code>false</code> yes-or-no flag set to <code>true</code> for a
            safety hazard (such as overheating or broken glass—not ordinary
            transit damage), a duplicate charge, or a missing order number.
          </p>
        </div>
        <p>We will cover three steps in order:</p>
        <ol>
          <li>
            <strong>Quantisation</strong>: keeping the same parameter count
            while storing affected weights with fewer bits.
          </li>
          <li>
            <strong>Distillation</strong>: training a smaller{" "}
            <strong>student model</strong> from a larger{" "}
            <strong>teacher model</strong>.
          </li>
          <li>
            <strong>Re-evaluation</strong>: testing compressed candidates on a{" "}
            <strong>holdout test set</strong> (examples withheld from training
            and tuning) alongside memory and latency limits.
          </li>
        </ol>
      </section>

      <section id="quantisation">
        <h2 tabIndex={-1}>Quantisation: same parameter count, fewer bits.</h2>
        <p>
          In Lesson 2.5, you saw that a model&apos;s knowledge lives in its{" "}
          <strong>weights</strong> (learned numbers, also called parameters).{" "}
          <strong>Weight quantisation</strong> keeps the same model architecture
          and parameter count, but represents affected weights with lower{" "}
          <strong>precision</strong>—fewer binary digits (bits) per number, such
          as moving from 16-bit down to 8-bit or 4-bit.
        </p>
        <p>
          Think of rounding measurements on a recipe card from two decimal
          places to whole numbers: the card takes less space, yet small rounding
          differences can accumulate on delicate steps. The analogy illustrates
          reduced numeric precision only—it ends at scale, interaction across
          billions of weights, and serving speed, which depends on your hardware
          and runtime.
        </p>
        <figure className={styles.figure}>
          <Image
            src={quantisation_precision_img}
            alt="Branching diagram from 16-bit baseline (~14 GB ideal weight-only estimate) to two alternatives: 8-bit weights (~7 GB, Lower memory) and 4-bit weights (~3.5 GB, More rounding risk), with a recipe-rounding analogy and key takeaways."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Weight quantisation branches from a 16-bit baseline to lower-bit
            formats, cutting ideal weight storage while risking approximation
            error.
          </figcaption>
        </figure>
        <div className={styles.exampleBox}>
          <p>
            <strong>In the Refund Desk helper (7B-parameter estimate):</strong>
          </p>
          <p>
            • Ideal weight-only storage drops from roughly{" "}
            <strong>14 GB</strong> at 16-bit to <strong>7 GB</strong> at 8-bit
            and <strong>3.5 GB</strong> at 4-bit (excluding quantisation
            metadata, weights kept at higher precision, and runtime memory).
          </p>
          <p>
            • Because generating each <strong>token</strong> (piece of output
            text) reads model weights from memory, smaller weights often reduce
            serving latency when your hardware supports lower-precision math—but
            lower precision can also tip a close token choice and break strict
            JSON or an edge-case rule.
          </p>
        </div>
        <p>
          In everyday life, saving a high-resolution photo as a heavily
          compressed image shrinks the file size dramatically, yet fine details
          such as small text inside the photo can blur. Quantisation can
          similarly leave common cases looking fine while tight, exacting
          details break.
        </p>
      </section>

      <section id="distillation">
        <h2 tabIndex={-1}>
          Distillation: a smaller student learns from a teacher.
        </h2>
        <p>
          <strong>Distillation</strong> changes the model in a different way:
          instead of rounding an existing model&apos;s weights, you train a
          separate <strong>student model</strong> using a larger{" "}
          <strong>teacher model&apos;s</strong> outputs (or probability scores)
          on task examples as a learning signal. Picking a student with fewer
          parameters achieves compression—note that distillation can also train
          same-size students for other goals, though compression uses a smaller
          one.
        </p>
        <p>
          Think of an apprentice learning a desk routine by studying worked
          examples written by a senior specialist. The analogy ends where
          distillation can also pass the teacher&apos;s probability scores
          (showing how likely the teacher considers different answers) when the
          teacher provides those scores, even if its weights stay private—and
          unlike a human apprentice, a student model has no common-sense backup
          for unfamiliar tickets.
        </p>
        <figure className={styles.figure}>
          <Image
            src={distillation_flow_img}
            alt="Left-to-right flow where Task examples enter Large teacher to produce Teacher outputs, and both Task examples and Teacher outputs feed into Student training to create a Smaller student with Fewer parameters, alongside an apprentice analogy."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Distillation trains a smaller student model from task examples and
            the teacher&apos;s outputs, reducing parameter count directly.
          </figcaption>
        </figure>
        <div className={styles.exampleBox}>
          <p>
            <strong>In the Refund Desk helper:</strong>
          </p>
          <p>
            • The team runs historical refund, shipping, and duplicate-charge
            tickets through a large teacher model, filters the outputs, and
            trains a smaller student model on those pairs.
          </p>
          <p>
            • The smaller student uses far less memory, but if annual-plan
            renewal tickets were rare or absent in its training examples, it can
            misclassify a held-out renewal ticket that has no order
            number—assigning the wrong category for the renewal and missing{" "}
            <code>needs_human: true</code> for the missing order number.
          </p>
        </div>
        <p>
          Real teams often combine both techniques—first distilling a smaller
          student, then quantising its weights. A third compression family,{" "}
          <strong>pruning</strong> (removing selected weights or structures),
          also exists in practice and is left outside this lesson.
        </p>
      </section>

      <section id="re-evaluation">
        <h2 tabIndex={-1}>Why general scores miss compression regressions.</h2>
        <p>
          A <strong>general benchmark</strong> is a broad public exam across
          many topics such as reading comprehension or trivia. After
          compression, a model&apos;s general benchmark score can move by less
          than one percentage point—yet your product&apos;s task can still break
          in ways users notice immediately.
        </p>
        <p>
          Think of checking a shortened flight manual by glancing at the table
          of contents instead of running the emergency checklist. The analogy
          captures why summary checks miss operational failures, though software
          teams can automate a fixed evaluation suite after each compression
          step—while keeping a separate untouched final holdout set if earlier
          results are used to tune settings or choose among candidates.
        </p>
        <figure className={styles.figure}>
          <Image
            src={re_evaluation_gate_img}
            alt="Flow from Compressed candidate branching into Holdout task suite (Common cases, Format checks, Edge-case rules) and Resource checks (Memory budget, Median latency), both converging into Ship or adjust, with a shortened flight manual analogy."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A ship decision combines holdout task checks with memory and latency
            budgets under the same test conditions.
          </figcaption>
        </figure>
        <p>
          Broad scores can hide task-specific regressions, so a re-evaluation
          suite typically tests three things:
        </p>
        <div className={styles.cardGrid}>
          <div className={styles.infoCard}>
            <h3>1. Strict formats</h3>
            <p>
              Wrapping JSON in a <strong>Markdown code fence</strong>{" "}
              (triple-backtick formatting) or adding extra prose breaks a strict{" "}
              <strong>parser</strong> (the program reading the JSON) even when
              the reply looks sensible to a human.
            </p>
          </div>
          <div className={styles.infoCard}>
            <h3>2. Edge-case rules</h3>
            <p>
              Multi-condition policies—like applying billing precedence or
              escalating a duplicate charge—can slip even while common requests
              keep passing.
            </p>
          </div>
          <div className={styles.infoCard}>
            <h3>3. Held-out phrasings</h3>
            <p>
              Testing on inputs withheld from training and tuning gives clearer
              evidence on how a candidate handles unfamiliar wording, though no
              small test set proves a policy holds on every future ticket.
            </p>
          </div>
        </div>
        <p>
          Always measure <strong>median reply latency</strong> (the middle
          response time across test requests on the same hardware) and memory
          footprint alongside your holdout suite: a model that passes every
          ticket but blows your latency budget still cannot ship.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Compare compressed candidates before shipping.</h2>
        <p>
          The Refund Desk team has a toy deployment gate: ideal weight storage
          at or below <strong>8 GB</strong>, median reply latency at or below{" "}
          <strong>250 ms</strong>, and <strong>4/4 passes</strong> on the
          holdout ticket suite. For format grading, a reply must parse as strict
          JSON with no extra prose or Markdown fences, and its parsed field
          names, values, and types must match (valid whitespace or key-order
          differences still pass).
        </p>
        <p>
          <strong>Try it in this order:</strong>
        </p>
        <ol>
          <li>
            Start with <strong>Baseline (16-bit)</strong> and check its budget
            fit, then click <strong>Run task re-evaluation</strong> to see why
            passing all 4 tickets is not enough when it exceeds the budget.
          </li>
          <li>
            Switch to <strong>Quantised (4-bit)</strong>: notice it meets both
            resource limits and drops only 0.7 percentage points on the general
            benchmark, then inspect which two tickets fail.
          </li>
          <li>
            Select <strong>Distilled student</strong> to see how it handles
            Cases 1–3 cleanly yet fails Case 4 on the holdout suite.
          </li>
          <li>
            Compare <strong>Quantised (8-bit)</strong> to confirm which
            candidate passes both the resource budget and the 4/4 toy gate.
          </li>
        </ol>
        <CompressionLab />
      </section>

      <section id="quick-questions">
        <h2 tabIndex={-1}>Quick questions.</h2>
        <div className={styles.qaList}>
          <div className={styles.qaItem}>
            <h3>Can teams combine distillation and quantisation?</h3>
            <p>
              Yes. A common pattern is to distil a smaller student model for the
              task and then quantise the student&apos;s weights, re-running the
              holdout suite alongside memory and latency checks after each step.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>Does 4-bit quantisation always break structured JSON?</h3>
            <p>
              No. Many tasks and modern quantisation methods tolerate 4-bit
              well, especially with task-matched <strong>calibration</strong>{" "}
              (tuning quantisation scales on representative sample inputs). The
              lesson is that you cannot assume it is safe without checking your
              own holdout cases.
            </p>
          </div>
          <div className={styles.qaItem}>
            <h3>Why must all test tickets be held out from distillation?</h3>
            <p>
              If a ticket appeared in the student&apos;s training or tuning
              examples, passing it can inflate the score because the model
              already saw that exact example—it gives far weaker evidence about
              how the student handles new customer messages.
            </p>
          </div>
        </div>
      </section>

      <Check
        id="check"
        question="A team quantises its 16-bit ticket-triage model to 4-bit. Ideal weight storage drops from about 14 GB to 3.5 GB, and its general benchmark score drops by 0.7 percentage points (from 86.0% to 85.3%). What should the team do before switching production traffic?"
        options={[
          "Switch all traffic immediately, because a 0.7-point drop on a general benchmark proves the model's ticket outputs are unchanged.",
          "Fine-tune the 4-bit model on the same public benchmark until the 0.7-point gap disappears.",
          "Re-evaluate the 4-bit model on a holdout set of real tickets—checking strict JSON format and edge-case rules—alongside memory and latency checks before deciding.",
          "Discard quantisation completely, because 4-bit models cannot produce valid JSON.",
        ]}
        correct={2}
        explanation="A tiny drop on a general benchmark does not guarantee that strict formatting, edge-case rules, or serving resources meet your product's bar. Running the compressed candidate on a holdout suite of real tickets alongside memory and latency checks gives you the evidence to ship or adjust."
        wrongFeedback={[
          "A small change on a broad benchmark can still hide failures on strict JSON formatting or specific escalation rules in your own task.",
          "Improving a public benchmark score does not test whether the compressed model still follows your ticket categories, required JSON fields, and escalation rules.",
          "",
          "4-bit quantisation does not automatically make valid JSON impossible; many tasks tolerate it well, which is why you test your own holdout cases instead of guessing.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayBox}>
          <p>
            <strong>Quantisation</strong> keeps the same parameter count and
            stores affected weights with fewer bits;{" "}
            <strong>distillation</strong> trains a smaller student model from a
            larger teacher&apos;s outputs.
          </p>
          <p>
            Neither method is lossless. Before shipping any compressed model,
            re-evaluate it on a <strong>holdout suite of your real task</strong>{" "}
            (including strict formats and edge-case rules) alongside your memory
            and latency budgets.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
