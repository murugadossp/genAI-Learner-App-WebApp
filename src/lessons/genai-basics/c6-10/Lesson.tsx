import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { ModelChooserLab } from "./ModelChooserLab";
import { ModelPractice } from "./ModelPractice";
import linearBaselineImage from "./images/linear-baseline.webp";
import neuralRawSignalsImage from "./images/neural-raw-signals.webp";
import treeEnsemblesImage from "./images/tree-ensembles.webp";
import styles from "./lesson.module.css";

const LINEAR_ALT =
  "Logistic baseline: Clean table columns to one risk score. Table columns Distance, Stops, and Rain flow left to right to Weighted sum with Weights + bias, then to Convert to risk showing Late-arrival risk. Analogy: Adding grocery items at fixed unit prices. Key takeaways: Fast CPU run and clear column weights; Sets a fast reference score; May miss curved column rules.";

const TREE_ALT =
  "Tree-based ensemble: Many yes-or-no splits combined on tables. Mixed table with Numbers + tags flows left to right to Split rules across Tree 1, Tree 2, and Tree 3, then merges into Combine tree outputs for Strong tabular fit. Analogy: Combining several specialist checklists together. Key takeaways: Captures sharp threshold rules; Often leads on medium mixed tables; Less suited to raw pixel layout.";

const NEURAL_ALT =
  "Neural network: Stacked layers learn patterns from raw photos. Raw box photo with Grid of pixels flows left to right through Hidden layers from Edges to dents to Damage prediction showing Learns visual features. Analogy: Spotting a dent directly by looking at a box. Key takeaways: Reads raw grids without hand-built columns; Often needs more data and training compute; Not automatic winner on small tables.";

export default function Lesson() {
  return (
    <LessonFrame
      number="10"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Neural networks vs other models"
      lead="Compare simpler models and neural networks using data, signal, compute budget, and measured validation results."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Choose a model using four practical clues.</h2>
        <p>
          A common myth says neural networks beat simpler models on any dataset.
          In practice, picking the right model means matching the tool to the
          job rather than choosing the largest architecture.
        </p>
        <p>
          A <strong>feature</strong> is one measurable input, such as a
          spreadsheet column. <strong>Tabular data</strong> stores inputs in
          structured rows and columns, whereas{" "}
          <strong>unstructured data</strong> means raw pixel grids, audio clips,
          or text sequences without pre-named columns.
        </p>
        <p>
          A <strong>baseline</strong> is a fast, simple starting model built to
          set a reference score. Teams compare candidate models on a{" "}
          <strong>validation set</strong>—held-out examples kept separate from
          training (
          <Link className="text-link" href="/learn/genai-basics/c5-05">
            Lesson 5.5
          </Link>
          )—using a task metric such as <strong>validation score</strong> (any
          held-out metric) or <strong>validation accuracy</strong> (the share of
          held-out yes/no examples predicted right).
        </p>
        <p>
          After training, <strong>inference</strong> means using the trained
          model to make predictions, and <strong>latency</strong> is how long
          one prediction takes. Good models also avoid letting training{" "}
          <strong>overfit</strong>—memorizing quirks in training rows instead of
          patterns that hold up on held-out examples.
        </p>
        <p>
          This lesson compares three model families:{" "}
          <strong>linear and logistic models</strong> (which add weighted
          columns in one flat step), <strong>decision trees</strong> and{" "}
          <strong>tree-based ensembles</strong> (which ask yes-or-no threshold
          questions across columns and combine multiple trees, such as random
          forests or gradient-boosted trees), and{" "}
          <strong>neural networks</strong> (stacked layers where a{" "}
          <strong>dense</strong> layer connects every unit to all inputs from
          the prior layer, and a nonlinear <strong>activation function</strong>{" "}
          transforms each unit&rsquo;s weighted sum so stacked layers can learn
          curves, Lesson 6.2).
        </p>
        <p>
          Follow one invented operations company,{" "}
          <strong>ParcelSort Depot</strong>, across three tasks using the same
          four clues:
        </p>

        <div className={styles.lensGrid}>
          <div className={styles.lensItem}>
            <span className={styles.lensNum}>Clue 01</span>
            <h3>Data shape and size</h3>
            <p>
              Are inputs clean table columns or raw pixels/audio, and how many
              labeled examples do you have?
            </p>
          </div>
          <div className={styles.lensItem}>
            <span className={styles.lensNum}>Clue 02</span>
            <h3>Task and signal</h3>
            <p>
              Do clues add smoothly, jump at sharp column thresholds, or form
              spatial patterns across pixels?
            </p>
          </div>
          <div className={styles.lensItem}>
            <span className={styles.lensNum}>Clue 03</span>
            <h3>Compute, speed &amp; clarity</h3>
            <p>
              What training time, CPU or GPU hardware, inference latency, and
              human audit rules apply?
            </p>
          </div>
          <div className={styles.lensItem}>
            <span className={styles.lensNum}>Clue 04</span>
            <h3>Validation vs baseline</h3>
            <p>
              Measure a fast baseline and contenders on the same validation set
              with a metric suited to the task.
            </p>
          </div>
        </div>
      </section>

      <section id="linear-baseline">
        <h2 tabIndex={-1}>Linear models set a fast, explainable baseline.</h2>
        <p>
          Think of estimating a grocery bill from item counts and unit prices:
          each extra carton adds a steady amount. A{" "}
          <strong>linear model</strong> predicts a number by multiplying each
          column by a learned multiplier called a <strong>weight</strong>,
          adding them into a <strong>weighted sum</strong>, and adding a
          starting offset called a <strong>bias</strong> (Lesson 6.1).
        </p>
        <p>
          During prediction, a <strong>logistic model</strong> takes that same
          weighted sum plus bias, passes it through a smooth curve to output a{" "}
          <strong>risk score (0 to 1)</strong>—here,{" "}
          <strong>late-arrival risk</strong>, the estimated probability that a
          parcel batch arrives late—and compares that risk score against a
          chosen cutoff (such as 0.5) to produce the yes-or-no label used for
          validation accuracy. Because the prediction step computes one flat
          weighted sum using <strong>learned weights</strong> found during
          training, these baselines run fast on CPUs and show one clear weight
          per column.
        </p>

        <figure className={styles.figure}>
          <Image
            src={linearBaselineImage}
            alt={LINEAR_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            A logistic baseline combines clean table columns using learned
            weights plus a bias and converts the sum into a 0-to-1 late-arrival
            risk score.
          </figcaption>
        </figure>

        <div className={styles.exampleBox}>
          <strong>
            ParcelSort example 1: Dispatch delay alert (invented figures)
          </strong>
          <ul className={styles.clueList}>
            <li>
              <strong>Task &amp; data:</strong> Predict whether a dispatch batch
              arrives late (yes/no) from 1,500 spreadsheet rows with 4 clean
              columns (distance in km, stops left, rain flag, express tier).
            </li>
            <li>
              <strong>Signal &amp; budget:</strong> Extra distance and rain
              steadily raise delay risk. The depot server runs on CPU (&lt; 2 ms
              inference limit), and dispatchers require one inspectable weight
              per column.
            </li>
            <li>
              <strong>Validation result:</strong> Logistic baseline hits 82%
              validation accuracy (0.2s CPU train, 0.1 ms inference). A tree
              ensemble scores 82.5% (0.8 ms, no single column weight) and a
              small dense neural net scores 80% (18s train). ParcelSort keeps
              the <strong>logistic baseline</strong>.
            </li>
          </ul>
        </div>

        <p>
          A logistic score with a cutoff can still flag when two simple yes/no
          flags are both true, because their weights add up. Its limit appears
          when risk jumps sharply only at the intersection of specific cutoffs
          on raw numeric columns—unless someone engineers a combined column
          first.
        </p>
      </section>

      <section id="tree-ensembles">
        <h2 tabIndex={-1}>Tree ensembles handle mixed table rules well.</h2>
        <p>
          Picture combining several specialist triage checklists: each checks
          simple cutoffs and together they catch interacting symptoms. A{" "}
          <strong>decision tree</strong> predicts by asking a chain of yes-or-no
          threshold checks—each test on a column is a{" "}
          <strong>split rule</strong> (such as &ldquo;late deliveries &gt;
          2?&rdquo;).
        </p>
        <p>
          Because a single tree can overfit training quirks, a{" "}
          <strong>tree-based ensemble</strong> combines many trees: random
          forests average or vote across parallel trees, whereas
          gradient-boosted trees add small tree corrections step by step. In
          benchmark studies on tabular datasets—such as Shwartz-Ziv &amp; Armon
          (2021) across datasets of roughly 7,000 to 1 million examples and
          Grinsztajn et al. (2022) on medium-sized datasets capped at 10,000
          training examples—boosted trees often outperformed the tested deep
          architectures while requiring less tuning time.
        </p>

        <figure className={styles.figure}>
          <Image
            src={treeEnsemblesImage}
            alt={TREE_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Tree-based ensembles pass mixed tabular rows through threshold split
            rules across multiple trees and combine their outputs.
          </figcaption>
        </figure>

        <div className={styles.exampleBox}>
          <strong>
            ParcelSort example 2: Business account renewal (invented figures)
          </strong>
          <ul className={styles.clueList}>
            <li>
              <strong>Task &amp; data:</strong> Predict whether a business
              shipper cancels next month (yes/no) from 18,000 rows and 16 mixed
              columns, including 4 unrelated marketing tags.
            </li>
            <li>
              <strong>Signal &amp; budget:</strong> Cancellation spikes when
              late deliveries exceed 2 and support tickets reach at least 1. The
              team has weekly CPU retraining (&lt; 1 min) and a &lt; 5 ms CPU
              inference budget; per-column weights are not required.
            </li>
            <li>
              <strong>Validation result:</strong> Logistic baseline scores 72%
              (0.3s CPU train, 0.1 ms pred). Gradient-boosted trees reach 87%
              (4s CPU train, 0.6 ms pred), while a dense neural net reaches 84%
              (90s GPU train, 2.5 ms pred). ParcelSort ships{" "}
              <strong>gradient-boosted trees</strong>.
            </li>
          </ul>
        </div>

        <p>
          Note two fair boundaries: trees can accept individual pixel values as
          table columns, though standard trees do not read 2D pixel layout
          directly; and specialized tabular neural architectures also exist when
          teams have huge clean tables or combine trees with neural models.
        </p>
      </section>

      <section id="neural-networks">
        <h2 tabIndex={-1}>Neural networks learn patterns from raw signals.</h2>
        <p>
          Recognizing a friend&rsquo;s voice in a noisy room works straight from
          sound waves rather than a spreadsheet of average volume. A{" "}
          <strong>neural network</strong> stacks layers of weighted units and
          nonlinear activation functions (
          <Link className="text-link" href="/learn/genai-basics/c6-02">
            Lesson 6.2
          </Link>
          ).
        </p>
        <p>
          Each <strong>hidden layer</strong> sits between the raw input and the
          final output, learning intermediate patterns directly from data. That
          layered learning often shines on unstructured signals—raw camera
          photos (vision networks in Lesson 6.7), audio waveforms, or ordered
          text (Lesson 6.8)—when enough examples and training compute exist.
        </p>

        <figure className={styles.figure}>
          <Image
            src={neuralRawSignalsImage}
            alt={NEURAL_ALT}
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Hidden layers turn raw pixel grids into edges, shapes, and damage
            predictions without hand-built damage columns.
          </figcaption>
        </figure>

        <div className={styles.exampleBox}>
          <strong>
            ParcelSort example 3: Conveyor box photos (invented figures)
          </strong>
          <ul className={styles.clueList}>
            <li>
              <strong>Task &amp; data:</strong> Flag damaged parcels (crushed
              corners or torn tape) across 220,000 raw color camera images (256
              by 256 pixels each), with no pre-built damage columns.
            </li>
            <li>
              <strong>Signal &amp; budget:</strong> Damage can appear anywhere
              in the pixel grid. A GPU server provides a 12-hour overnight
              training window, and the camera box allows up to 15 ms per
              prediction.
            </li>
            <li>
              <strong>Validation result:</strong> On simple brightness and color
              averages, a logistic baseline scores 58% (0.5s CPU train, 0.2 ms
              pred) and a tree ensemble scores 63% (6s CPU train, 0.7 ms pred).
              A vision neural network reading raw pixels scores 95% (3 hours GPU
              train within the 12-hour window, 8 ms pred). ParcelSort ships the{" "}
              <strong>neural network</strong>.
            </li>
          </ul>
        </div>

        <p>
          Still, on medium-sized tabular datasets (around 10,000 training
          examples) with uninformative columns, standard dense neural networks
          often require careful feature scaling, more tuning (Lesson 6.5), and
          longer training runs, while trailing boosted trees in benchmark
          studies such as Grinsztajn et al. (2022).
        </p>
      </section>

      <section id="compare-and-measure">
        <h2 tabIndex={-1}>Compare models on a validation set, not on hype.</h2>
        <p>
          The goal is not to guess a winner from reputation alone. Start with a
          fast baseline, check all four clues, and let held-out validation
          metrics and hardware budgets settle the choice.
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Model family</th>
                <th>Data &amp; signal fit</th>
                <th>Budget &amp; clarity</th>
                <th>Typical validation clue</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="Model family"
                >
                  Linear / logistic
                </th>
                <td data-label="Data &amp; signal fit">
                  Clean tables, steady additive trends
                </td>
                <td data-label="Budget &amp; clarity">
                  Very fast CPU run; clear per-column weights
                </td>
                <td data-label="Typical validation clue">
                  Sets a fast reference score; may trail when rules interact
                </td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="Model family"
                >
                  Tree ensemble
                </th>
                <td data-label="Data &amp; signal fit">
                  Mixed tables, sharp threshold rules
                </td>
                <td data-label="Budget &amp; clarity">
                  Fast CPU tuning &amp; prediction; less transparent
                </td>
                <td data-label="Typical validation clue">
                  Often leads on medium tabular benchmarks
                </td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="Model family"
                >
                  Neural network
                </th>
                <td data-label="Data &amp; signal fit">
                  Raw pixels, audio, text, or complex curves
                </td>
                <td data-label="Budget &amp; clarity">
                  Higher training compute &amp; tuning; harder to audit
                </td>
                <td data-label="Typical validation clue">
                  Often excels on raw signals when data &amp; budget fit
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="micro">
          ParcelSort illustrative validation log (invented numbers across the
          three tasks above; all candidates evaluated on the same validation
          split per task):
        </p>

        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>ParcelSort task</th>
                <th>Logistic baseline</th>
                <th>Boosted trees</th>
                <th>Neural network</th>
                <th>Selected</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="ParcelSort task"
                >
                  Dispatch (1,500 rows)
                </th>
                <td data-label="Logistic baseline">
                  82% (0.2s CPU, 0.1 ms, weights)
                </td>
                <td data-label="Boosted trees">82.5% (0.8 ms)</td>
                <td data-label="Neural network">80% (18s CPU)</td>
                <td data-label="Selected">
                  <span className={styles.winnerBadge}>Logistic</span>
                </td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="ParcelSort task"
                >
                  Renewal (18,000 rows)
                </th>
                <td data-label="Logistic baseline">72% (0.3s CPU, 0.1 ms)</td>
                <td data-label="Boosted trees">87% (4s CPU, 0.6 ms)</td>
                <td data-label="Neural network">84% (90s GPU, 2.5 ms)</td>
                <td data-label="Selected">
                  <span className={styles.winnerBadge}>Boosted trees</span>
                </td>
              </tr>
              <tr>
                <th
                  scope="row"
                  className={styles.rowTitle}
                  data-label="ParcelSort task"
                >
                  Photos (220,000 images)
                </th>
                <td data-label="Logistic baseline">
                  58% (color avg, 0.5s CPU, 0.2 ms)
                </td>
                <td data-label="Boosted trees">
                  63% (color avg, 6s CPU, 0.7 ms)
                </td>
                <td data-label="Neural network">
                  95% (raw pixels, 3h GPU, 8 ms)
                </td>
                <td data-label="Selected">
                  <span className={styles.winnerBadge}>Neural net</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl className={styles.qaList}>
            <div className={styles.qaItem}>
              <dt>
                If neural networks can learn curves, why start with a simple
                baseline?
              </dt>
              <dd>
                A fast baseline verifies your data pipeline early and gives a
                concrete validation score that any heavier model must beat to
                earn its extra cost.
              </dd>
            </div>
            <div className={styles.qaItem}>
              <dt>
                Do tree-based ensembles always beat neural networks on tables?
              </dt>
              <dd>
                No. While boosted trees often lead on medium mixed tables with
                less tuning, smooth numeric logs or specialized tabular neural
                architectures can outperform trees on some tasks.
              </dd>
            </div>
            <div className={styles.qaItem}>
              <dt>
                When does a neural network justify extra training compute?
              </dt>
              <dd>
                When the signal lives in raw pixels, audio, or language
                sequences—or complex smooth curves—and measured validation gains
                beat simpler baselines within your latency budget.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Pick a model for a case.</h2>
        <p>
          Put the four-clue lens to work across five realistic scenarios,
          including ParcelSort&rsquo;s conveyor cameras and two cases where
          measured validation evidence overturns common stereotypes.
        </p>
        <ModelChooserLab />
      </section>

      <section id="practice">
        <h2 tabIndex={-1}>Test the four-clue lens on new choices.</h2>
        <p>
          Apply the same four clues—data shape and size, task signal, budget,
          and measured validation results—to three fresh model-selection checks.
        </p>
        <ModelPractice />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="Illustrative scenario (invented figures assuming one shared validation split, with all prediction latencies measured on the target CPU): A bank wants the highest validation accuracy for predicting credit-card default (yes/no) within a 3 ms CPU inference limit (no single-column weights required). Data & signal: 15,000 spreadsheet rows with mixed numeric balances, account categories, and 4 unrelated promo columns; risk spikes when high balances, short account history, and certain merchant codes combine at sharp cutoffs. Measured results: logistic baseline 76% (0.3s CPU train, 0.1 ms CPU pred), gradient-boosted trees 88% (5s CPU train, 0.8 ms CPU pred), dense neural net 86% (125s GPU train, 7 ms CPU pred). Which choice best follows the four-clue decision lens?"
        options={[
          "Pick the dense neural network because multi-layer networks have higher modeling capacity, even at 86% and 7 ms.",
          "Pick the gradient-boosted tree ensemble because it fits mixed threshold rules, stays under 3 ms on CPU (0.8 ms), and achieved the highest validation accuracy (88%).",
          "Pick the logistic baseline because 0.1 ms inference and 0.3s CPU training use the least compute.",
          "Pick the dense neural network because it used 125s of GPU training rather than 5s on CPU.",
        ]}
        correct={1}
        explanation="Boosted trees fit all four clues here: mixed threshold rules, fast CPU inference under 3 ms (0.8 ms), modest CPU training time (5s), and the highest validation accuracy (88%) over the 76% baseline."
        wrongFeedback={[
          "On this validation split, the dense neural network scored 2 points lower than boosted trees (86% vs 88%) and exceeded the 3 ms CPU limit at 7 ms.",
          "",
          "While 0.1 ms is fastest, boosted trees also clear the 3 ms CPU limit at 0.8 ms while scoring 12 points higher on validation accuracy (88% vs 76%).",
          "Elapsed training time does not determine validation quality—the dense neural network trailed boosted trees on both validation accuracy (86% vs 88%) and CPU prediction latency (7 ms vs 0.8 ms).",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className="takeaway-card">
          <span className="eyebrow">Decision rule</span>
          <h3>Let the four clues and validation data decide.</h3>
          <p>
            No single model family wins every job. Check data shape and size,
            how the signal behaves, and your compute, latency, and explanation
            budget—then build a fast baseline and keep the simplest eligible
            model that wins on held-out validation results (or keep the baseline
            if no challenger clears a required improvement bar).
          </p>
          <p className={`micro ${styles.takeawayLinks}`}>
            Review how held-out splits work in{" "}
            <Link className="text-link" href="/learn/genai-basics/c5-05">
              Training, validation and test sets
            </Link>
            , or return to{" "}
            <Link className="text-link" href="/course/chapter-6">
              Chapter 6
            </Link>
            .
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
