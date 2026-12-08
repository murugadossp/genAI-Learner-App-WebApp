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
        <h3>Inside the numbers: where rounding error comes from</h3>
        <p>
          To see why fewer bits add error, take three sample 16-bit weights (
          <code>0.1834</code>, <code>-0.7412</code>, <code>0.5198</code>) and
          map them onto symmetric integer buckets using a shared{" "}
          <strong>scale factor</strong> (largest absolute weight divided by the
          maximum bucket). For each weight, divide by the scale, round to the
          nearest integer bucket, then multiply back by the scale—with signed
          error defined as <strong>restored − original</strong> (for example, at{" "}
          <code>INT4</code>, <code>+0.1834 / 0.1059 ≈ +1.73</code> rounds to
          bucket <code>+2</code>, restoring <code>+0.2118</code>, error{" "}
          <code>+0.0284</code>):
        </p>
        <div
          className={styles.tableWrap}
          tabIndex={0}
          role="region"
          aria-label="Sample weight quantisation table"
          data-testid="quant-math-table"
        >
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th scope="col">Original (16-bit)</th>
                <th scope="col">INT8 bucket (−127..127)</th>
                <th scope="col">INT8 restored (error)</th>
                <th scope="col">INT4 bucket (−7..7)</th>
                <th scope="col">INT4 restored (error)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.numCell}>+0.1834</td>
                <td className={styles.numCell}>+31</td>
                <td className={styles.numCell}>+0.1809 (−0.0025)</td>
                <td className={styles.numCell}>+2</td>
                <td className={styles.numCell}>+0.2118 (+0.0284)</td>
              </tr>
              <tr>
                <td className={styles.numCell}>−0.7412</td>
                <td className={styles.numCell}>−127</td>
                <td className={styles.numCell}>−0.7412 (0.0000)</td>
                <td className={styles.numCell}>−7</td>
                <td className={styles.numCell}>−0.7412 (0.0000)</td>
              </tr>
              <tr>
                <td className={styles.numCell}>+0.5198</td>
                <td className={styles.numCell}>+89</td>
                <td className={styles.numCell}>+0.5194 (−0.0004)</td>
                <td className={styles.numCell}>+5</td>
                <td className={styles.numCell}>+0.5294 (+0.0096)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="micro">
          Symmetric absmax example: <code>INT8</code> scale ={" "}
          <code>0.7412 / 127 ≈ 0.00584</code>; <code>INT4</code> scale ={" "}
          <code>0.7412 / 7 ≈ 0.1059</code>. For <code>+0.1834</code>, the 4-bit
          step size is over 18× coarser, turning a tiny <code>−0.0025</code>{" "}
          shift at 8-bit into a <code>+0.0284</code> shift at 4-bit. Real
          production formats often use group-wise scales or floating-point 8-bit
          (<code>FP8</code>), but the same precision trade-off applies.
        </p>
        <div className={styles.exampleBox}>
          <p>
            <strong>Real-world formats you will encounter:</strong>
          </p>
          <p>
            • <strong>16-bit (FP16 / BF16):</strong> typical uncompressed
            serving baseline on server GPUs.
          </p>
          <p>
            • <strong>8-bit (INT8 / FP8):</strong> widely used in production
            serving on GPUs with native 8-bit support, roughly halving weight
            storage while staying close to baseline on many tasks.
          </p>
          <p>
            • <strong>4-bit (AWQ, GPTQ, and 4-bit GGUF files):</strong>{" "}
            <code>AWQ</code> and <code>GPTQ</code> are common 4-bit quantisation
            methods, and <code>GGUF</code> is a file container that supports
            multiple precisions (frequently distributed in 4-bit variants for
            local runtimes). Cutting ideal weight storage by ~4× often lets
            7B–8B open-weight checkpoints fit on a laptop or single consumer
            GPU—subject to available RAM/VRAM, runtime overhead, and context
            length.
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
          A common real-world pattern combines both methods: run a large
          frontier teacher on verified task prompts, fine-tune a small 3B–8B
          open-weight student on the curated outputs, and then quantise the
          student to 8-bit or 4-bit—re-evaluating after each step so you know
          which step introduced any regression.
        </p>
        <h3>Comparing compression methods at a glance</h3>
        <p>
          A third compression family, <strong>pruning</strong> (removing
          selected weights or structures), also exists in practice. Its
          mathematics is outside this lesson, but seeing all three side by side
          clarifies when each fits:
        </p>
        <div
          className={styles.tableWrap}
          tabIndex={0}
          role="region"
          aria-label="Comparison of compression methods"
          data-testid="methods-compare-table"
        >
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">What changes</th>
                <th scope="col">Illustrative size reduction</th>
                <th scope="col">Training / data needed</th>
                <th scope="col">Where it shines</th>
                <th scope="col">Main failure mode</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Quantisation</strong>
                </td>
                <td>Same parameter count; fewer bits per affected weight</td>
                <td>
                  ~2× (8-bit) to ~4× (4-bit) ideal weight-storage bytes (same
                  parameter count)
                </td>
                <td>None to small calibration sample (post-training)</td>
                <td>
                  Fastest drop-in memory cut for local or self-hosted GPUs
                </td>
                <td>
                  Rounding drift on strict formats, math, or tight edge-case
                  rules
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Distillation</strong>
                </td>
                <td>New smaller student model trained from a larger teacher</td>
                <td>
                  Often several-fold fewer parameters (depends on the chosen
                  student size)
                </td>
                <td>Curated teacher examples + student training run</td>
                <td>High-volume, narrow tasks with clear quality examples</td>
                <td>
                  Blind spots on unseen phrasings outside the training mix
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Pruning</strong>
                </td>
                <td>Removes selected weights, neurons, or layers</td>
                <td>
                  Varies by sparsity target and hardware support (often modest
                  without retraining)
                </td>
                <td>Usually needs recovery fine-tuning after removal</td>
                <td>
                  Structured speedups when hardware supports pruned shapes
                </td>
                <td>
                  Sharp quality drop if critical pathways are removed without
                  recovery
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
          Broad scores can hide task-specific regressions, so teams follow a
          concrete <strong>4-step re-evaluation protocol</strong> before
          shipping any compressed candidate:
        </p>
        <ol>
          <li>
            <strong>Lock test conditions:</strong> keep the exact same prompts,
            decoding settings (such as temperature and maximum reply length),
            target serving hardware, request rate, concurrency, and serving
            configuration so differences come from the model, not the harness or
            load.
          </li>
          <li>
            <strong>Run a paired baseline-vs-compressed diff:</strong> test both
            models on the exact same holdout cases across strict format/JSON
            validity, tool-call and edge-case rules, safety/refusal behaviour,
            and long-context accuracy—inspecting every case where the baseline
            passed and the compressed candidate flipped to fail.
          </li>
          <li>
            <strong>Check tail latency and peak VRAM:</strong> measure{" "}
            <strong>p95 latency</strong> (the response time that about 95% of
            requests meet or beat, not only{" "}
            <strong>median reply latency</strong>—the middle response time) and{" "}
            <strong>peak VRAM</strong> (total GPU memory for model weights, the{" "}
            <strong>KV cache</strong>—per-request attention memory that grows
            with context length and concurrent users—activations, and runtime
            buffers) under the same representative load.
          </li>
          <li>
            <strong>Decide from the failing slice:</strong> ship if both task
            and resource gates pass; step up precision (such as 4-bit to 8-bit)
            or improve calibration if quantisation broke formatting or rules; or
            expand and clean the distillation dataset if a student missed an
            unfamiliar slice.
          </li>
        </ol>
        <div className={styles.diffBox} data-testid="paired-diff-example">
          <p>
            <strong>
              Paired before-vs-after diff (illustrative, Case 2 ticket):
            </strong>{" "}
            &ldquo;Order #7710 says delivered, but the box arrived empty.&rdquo;
          </p>
          <div className={styles.outputGrid}>
            <div className={styles.outputBlock}>
              <span className={styles.outputLabel}>
                16-bit baseline · Pass (strict JSON)
              </span>
              <pre className={styles.codeSnippet}>
                {
                  '{"category": "shipping", "order_id": "7710", "needs_human": false}'
                }
              </pre>
            </div>
            <div className={styles.outputBlock}>
              <span className={styles.outputLabel}>
                4-bit candidate · Fail (parser error)
              </span>
              <pre className={styles.codeSnippet}>
                {
                  'Here is the JSON:\n```json\n{"category": "shipping", "order_id": "7710", "needs_human": false}\n```'
                }
              </pre>
            </div>
          </div>
          <p className="micro">
            To a human reader, both replies identify the right ticket fields. To
            a strict <strong>parser</strong> (the program reading the JSON), the
            4-bit candidate&apos;s extra prose and{" "}
            <strong>Markdown code fence</strong> (triple-backtick wrapper) cause
            an immediate failure—a regression that a broad benchmark score can
            completely hide.
          </p>
        </div>
        <div className={styles.cardGrid}>
          <div className={styles.infoCard}>
            <h3>1. Strict formats</h3>
            <p>
              Wrapping JSON in a Markdown code fence or adding extra prose
              breaks strict parsers even when the reply looks sensible to a
              human.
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
          response time across test requests on the same hardware), p95 tail
          latency, and peak memory alongside your holdout suite: a model that
          passes every ticket but blows your resource budget still cannot ship.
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
