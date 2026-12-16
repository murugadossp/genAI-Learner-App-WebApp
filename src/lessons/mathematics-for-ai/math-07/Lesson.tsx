import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { EntropyLab } from "./EntropyLab";
import surpriseBitsImage from "./surprise-bits.webp";
import entropySpreadImage from "./entropy-spread.webp";
import crossEntropyPenaltyImage from "./cross-entropy-penalty.webp";
import nextTokenLossImage from "./next-token-loss.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      number="M7.1"
      title="Information, entropy and cross-entropy"
      lead="Measure how surprising an outcome is in bits, average that surprise into entropy, and see how cross-entropy scores a language model's next-token predictions."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Information, entropy and cross-entropy: Measuring surprise in AI.
        </h2>
        <p>
          When a language model predicts the next word in a sentence, it assigns
          a probability to every candidate token. To train that model, we need a
          way to measure how surprised the model is when the real word arrives.
        </p>
        <p>
          This lesson pairs with{" "}
          <Link href="/learn/genai-basics/c2-02">
            Lesson 2.2 (How a model predicts the next token)
          </Link>{" "}
          and builds on{" "}
          <Link href="/learn/mathematics-for-ai/math-03">
            Lesson M3.1 (Functions and graphs)
          </Link>{" "}
          and Chapter M5 (Probability distributions). You will meet four ideas
          in order:
        </p>
        <ol>
          <li>
            <strong>Surprise in bits:</strong> How unexpected a single outcome
            is, written <code>−log₂(p)</code>.
          </li>
          <li>
            <strong>Entropy H(P):</strong> The average surprise of a true
            probability distribution <code>P</code> judging itself.
          </li>
          <li>
            <strong>Cross-entropy H(P, Q):</strong> The total average surprise
            when outcomes from reality <code>P</code> are scored by a
            model&apos;s guess <code>Q</code>.
          </li>
          <li>
            <strong>Next-token training loss:</strong> How cross-entropy
            collapses to one term on a single observed training word.
          </li>
        </ol>
        <div className={styles.exampleBox}>
          <h3>Quick refresher</h3>
          <p className={styles.exampleSetup}>
            Two building blocks we use in every calculation below:
          </p>
          <div className={styles.ruleGrid}>
            <div className={styles.ruleChip}>
              <strong>Probability distribution</strong>
              Assigns every possible outcome a number between <code>
                0
              </code> and <code>1</code> so all probabilities sum to{" "}
              <code>1.00</code> (100%).
            </div>
            <div className={styles.ruleChip}>
              <strong>Base-2 logarithm</strong>
              <code>log₂(n)</code> asks &ldquo;what power of 2 gives{" "}
              <code>n</code>?&rdquo;, so <code>−log₂(p) = log₂(1 / p)</code>{" "}
              counts how many halvings from <code>1</code> reach <code>p</code>.
            </div>
          </div>
        </div>
        <p>
          Throughout this lesson, we distinguish the three core quantities by
          one consistent rule: <strong>what is averaged</strong>, and{" "}
          <strong>which probabilities score the outcomes</strong>.
        </p>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Criterion distinguishing surprise, entropy, and cross-entropy"
          >
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">What is averaged?</th>
                <th scope="col">Scoring probability</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Surprise</strong> I(x)
                </td>
                <td>Nothing — one single outcome x</td>
                <td>p(x)</td>
              </tr>
              <tr>
                <td>
                  <strong>Entropy</strong> H(P)
                </td>
                <td>Outcomes drawn from reality P</td>
                <td>True P(x)</td>
              </tr>
              <tr>
                <td>
                  <strong>Cross-entropy</strong> H(P, Q)
                </td>
                <td>Outcomes drawn from reality P</td>
                <td>Model Q(x)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="surprise-bits">
        <h2 tabIndex={-1}>
          Rare events carry more surprise, measured in bits.
        </h2>
        <p>
          <strong>Everyday analogy:</strong> In a game of 20 Questions, a{" "}
          <strong>balanced</strong> yes/no question halves the remaining
          probability mass. Each time you halve an outcome&apos;s probability,
          learning that it happened carries one more <strong>bit</strong> of
          information.
        </p>
        <p>
          In information theory, the <strong>surprise</strong> (also called{" "}
          <em>self-information</em>) of a single outcome <code>x</code> with
          probability <code>p(x)</code> is <code>I(x) = −log₂(p(x))</code>.
          Probability and surprise move in opposite directions: rarer events
          carry more surprise, and halving probability always adds exactly 1 bit
          (<code>−log₂(p / 2) = −log₂(p) + 1</code>).
        </p>
        <div className={styles.exampleBox}>
          <h3>
            Worked example: Surprise for &ldquo;The cat sat on the ___&rdquo;
          </h3>
          <p className={styles.exampleSetup}>
            In a toy 4-word storybook corpus, the true next-word probabilities
            for <code>mat</code>, <code>bed</code>, <code>roof</code>, and{" "}
            <code>moon</code> are <code>0.50, 0.25, 0.125, 0.125</code> (summing
            to <code>1.00</code>).
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Score the most likely word (<code>mat</code>, p = 0.50)
                </div>
                <div className={styles.stepEq}>
                  I(mat) = −log₂(0.50) = log₂(2) = 1.00 bit
                </div>
                <p className={styles.stepNote}>
                  One halving from 1 to 1/2 carries exactly 1 bit of surprise.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Halve the probability to <code>bed</code> (p = 0.25)
                </div>
                <div className={styles.stepEq}>
                  I(bed) = −log₂(0.25) = log₂(4) = 2.00 bits
                </div>
                <p className={styles.stepNote}>
                  Cutting probability from 0.50 to 0.25 adds +1 bit.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Halve again for <code>roof</code> and <code>moon</code> (p =
                  0.125 each)
                </div>
                <div className={styles.stepEq}>
                  I(roof) = I(moon) = −log₂(0.125) = log₂(8) = 3.00 bits
                </div>
                <p className={styles.stepNote}>
                  Three halvings from 1 to 1/8 give 3 bits of surprise.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Probability and surprise move in opposite
            directions — every halving of probability adds 1 bit.
          </p>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Surprise in bits for four candidate words"
          >
            <thead>
              <tr>
                <th scope="col">Word x</th>
                <th scope="col">Probability p(x)</th>
                <th scope="col">Halvings from 1</th>
                <th scope="col">Surprise −log₂ p(x)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>mat</td>
                <td className={styles.numCell}>0.50 (1/2)</td>
                <td className={styles.numCell}>1</td>
                <td className={styles.numCell}>1.00 bit</td>
              </tr>
              <tr>
                <td>bed</td>
                <td className={styles.numCell}>0.25 (1/4)</td>
                <td className={styles.numCell}>2</td>
                <td className={styles.numCell}>2.00 bits</td>
              </tr>
              <tr>
                <td>roof</td>
                <td className={styles.numCell}>0.125 (1/8)</td>
                <td className={styles.numCell}>3</td>
                <td className={styles.numCell}>3.00 bits</td>
              </tr>
              <tr>
                <td>moon</td>
                <td className={styles.numCell}>0.125 (1/8)</td>
                <td className={styles.numCell}>3</td>
                <td className={styles.numCell}>3.00 bits</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Outside the running example:</strong> Hearing &ldquo;it is
          sunny in July&rdquo; in a dry summer climate barely surprises you
          (high probability, near 0 bits), whereas hearing &ldquo;a snowstorm
          hit in July&rdquo; carries high surprise (tiny probability, many
          bits). An outcome with probability <code>1.00</code> has{" "}
          <code>0</code> bits of surprise, while an impossible event (
          <code>p = 0</code>) has infinite surprise.
        </p>
        <figure className={styles.figure}>
          <Image
            src={surpriseBitsImage}
            alt="Three-step diagram titled Surprise in bits showing mat at p = 0.50 with 1 bit, pointing right with divided by 2 adds 1 bit to bed at p = 0.25 with 2 bits, and pointing right to roof at p = 0.125 with 3 bits, paired with a balanced yes/no question analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Each time an outcome&apos;s probability is cut in half, its surprise
            increases by exactly 1 bit.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>
              If an event&apos;s probability drops from 0.50 to 0.25, how much
              does its surprise change?
            </dt>
            <dd>
              It increases by 1 bit (from 1 bit to 2 bits), because halving
              probability always adds 1 bit.
            </dd>
            <dt>What is the surprise of an event with probability 1.00?</dt>
            <dd>
              0 bits: because it is guaranteed to happen, observing it tells you
              nothing new (−log₂(1) = 0).
            </dd>
          </dl>
        </div>
      </section>

      <section id="entropy-average">
        <h2 tabIndex={-1}>
          Entropy is the average surprise of a true distribution.
        </h2>
        <p>
          <strong>Everyday analogy:</strong> Packing for a desert city that is
          sunny almost every day is simple, while packing for a coastal city
          with equal odds of sun, rain, wind, and fog requires more backup
          plans. <strong>Entropy</strong> puts a single number on how
          unpredictable a true distribution is on average.
        </p>
        <p>
          For a true probability distribution <code>P</code>,{" "}
          <strong>Shannon entropy</strong> weights each outcome&apos;s surprise
          by how often that outcome actually happens:{" "}
          <code>H(P) = Σ P(x) · (−log₂ P(x))</code>. If an outcome never happens
          (<code>P(x) = 0</code>), information theory uses the standard limit
          convention <code>0 · log₂(0) = 0</code> so an impossible outcome adds
          nothing to the average.
        </p>
        <div className={styles.exampleBox}>
          <h3>Worked example: Entropy of the skewed distribution P</h3>
          <p className={styles.exampleSetup}>
            Compute <code>H(P) = Σ P(x) · (−log₂ P(x))</code> for{" "}
            <code>P = (0.50, 0.25, 0.125, 0.125)</code> over{" "}
            <code>mat, bed, roof, moon</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  List each word&apos;s surprise −log₂ P(x)
                </div>
                <div className={styles.stepEq}>
                  I(mat) = 1, I(bed) = 2, I(roof) = 3, I(moon) = 3 bits
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Multiply each surprise by its true probability P(x)
                </div>
                <div className={styles.stepEq}>
                  0.50 × 1 = 0.50 | 0.25 × 2 = 0.50 | 0.125 × 3 = 0.375 | 0.125
                  × 3 = 0.375
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add the weighted terms to get average surprise
                </div>
                <div className={styles.stepEq}>
                  H(P) = 0.50 + 0.50 + 0.375 + 0.375 = 1.75 bits
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Compare extremes below:</strong> Concentrating all
            probability on one word drops entropy to <code>0.00 bits</code>,
            while spreading it evenly raises entropy to <code>2.00 bits</code>.
          </p>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Entropy of certain, skewed, and uniform distributions over four words"
          >
            <thead>
              <tr>
                <th scope="col">True distribution P</th>
                <th scope="col">Probabilities (mat, bed, roof, moon)</th>
                <th scope="col">Entropy H(P)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Certain</td>
                <td className={styles.numCell}>1.00, 0, 0, 0</td>
                <td className={styles.numCell}>0.00 bits</td>
              </tr>
              <tr>
                <td>Skewed</td>
                <td className={styles.numCell}>0.50, 0.25, 0.125, 0.125</td>
                <td className={styles.numCell}>1.75 bits</td>
              </tr>
              <tr>
                <td>Uniform</td>
                <td className={styles.numCell}>0.25, 0.25, 0.25, 0.25</td>
                <td className={styles.numCell}>2.00 bits</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Outside the running example:</strong> A trick coin that always
          lands on Heads has <code>0.00 bits</code> of entropy (zero
          uncertainty), while a fair 50/50 coin has <code>1.00 bit</code> of
          entropy. Notice that entropy is a property of reality <code>P</code>{" "}
          alone — high entropy means the situation itself is genuinely
          uncertain, not that a model is broken.
        </p>
        <figure className={styles.figure}>
          <Image
            src={entropySpreadImage}
            alt="Three side-by-side bar charts titled Entropy: Average surprise comparing Certain at 0.00 bits with only mat full, Skewed at 1.75 bits with decreasing bars for mat, bed, roof, moon, and Uniform at 2.00 bits with four equal bars, paired with a weather analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            As probability spreads more evenly across the four words, average
            surprise rises from 0.00 bits to the 4-word maximum of 2.00 bits.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>Does high entropy mean a prediction model is broken?</dt>
            <dd>
              No. Entropy H(P) depends only on the true distribution P; a
              genuinely uncertain situation (like a fair coin or uniform 4-word
              choice) has high entropy even for a perfect model.
            </dd>
            <dt>
              Why does an impossible outcome (P(x) = 0) not make entropy
              infinite?
            </dt>
            <dd>
              Because it never occurs, its weight in the average is 0, and
              information theory defines 0 · log₂(0) = 0.
            </dd>
          </dl>
        </div>
      </section>

      <section id="cross-entropy-mismatch">
        <h2 tabIndex={-1}>
          Cross-entropy is the average surprise when a model predicts real
          outcomes.
        </h2>
        <p>
          <strong>Everyday analogy:</strong> Imagine packing for a trip using a
          weather forecast that disagrees with the real local climate. You still
          experience the real weather, but your suitcase was packed for the
          forecast — so you get caught off guard more often than necessary.
        </p>
        <p>
          In AI, outcomes arrive according to the true distribution{" "}
          <code>P</code>, while a model outputs its own predicted distribution{" "}
          <code>Q</code>. <strong>Cross-entropy</strong> averages the
          model&apos;s surprise <code>−log₂ Q(x)</code> over reality{" "}
          <code>P</code>: <code>H(P, Q) = Σ P(x) · (−log₂ Q(x))</code>.
        </p>
        <p>
          Cross-entropy is always at least the true entropy:{" "}
          <code>H(P, Q) ≥ H(P)</code>, with <code>H(P, Q) = H(P)</code> only
          when <code>Q</code> matches <code>P</code> on every outcome. The gap{" "}
          <code>H(P, Q) − H(P)</code> is the{" "}
          <strong>extra mismatch penalty</strong> (called <em>KL divergence</em>{" "}
          in information theory).
        </p>
        <p>
          For zero probabilities, if <code>P(x) = 0</code> that term contributes{" "}
          <code>0</code> regardless of <code>Q(x)</code>. However, if{" "}
          <code>P(x) &gt; 0</code> and <code>Q(x) = 0</code>, the model called a
          real outcome impossible and cross-entropy becomes infinite (
          <code>+∞</code>).
        </p>
        <div className={styles.exampleBox}>
          <h3>Worked example: Scoring a mismatched model (Favors moon)</h3>
          <p className={styles.exampleSetup}>
            Reality is skewed <code>P = (0.50, 0.25, 0.125, 0.125)</code> with{" "}
            <code>H(P) = 1.75 bits</code>, while the model predicts{" "}
            <code>Q = (0.125, 0.125, 0.25, 0.50)</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Find the model&apos;s surprise −log₂ Q(x) for each word
                </div>
                <div className={styles.stepEq}>
                  mat: 3 bits | bed: 3 bits | roof: 2 bits | moon: 1 bit
                </div>
                <p className={styles.stepNote}>
                  The model expects <code>moon</code> (1 bit) and is heavily
                  surprised by <code>mat</code> (3 bits).
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Weight the model&apos;s surprises by reality P(x)
                </div>
                <div className={styles.stepEq}>
                  H(P, Q) = 0.50(3) + 0.25(3) + 0.125(2) + 0.125(1) = 1.50 +
                  0.75 + 0.25 + 0.125 = 2.625 bits
                </div>
                <p className={styles.stepNote}>
                  Because <code>mat</code> occurs half the time in reality,
                  paying 3 bits on it dominates the average.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Subtract true entropy H(P) to isolate the mismatch penalty
                </div>
                <div className={styles.stepEq}>
                  Extra mismatch = H(P, Q) − H(P) = 2.625 − 1.75 = +0.875 bits
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Cross-entropy equals irreducible true
            entropy (<code>1.75 bits</code>) plus extra mismatch bits (
            <code>+0.875 bits</code>). Compare all three models below.
          </p>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Cross-entropy of three models scored against skewed reality P"
          >
            <thead>
              <tr>
                <th scope="col">Model Q</th>
                <th scope="col">Q(mat, bed, roof, moon)</th>
                <th scope="col">H(P, Q)</th>
                <th scope="col">Extra</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Match P</td>
                <td className={styles.numCell}>0.50, 0.25, 0.125, 0.125</td>
                <td className={styles.numCell}>1.75 bits</td>
                <td className={styles.numCell}>0.00 bits</td>
              </tr>
              <tr>
                <td>Flat guess</td>
                <td className={styles.numCell}>0.25, 0.25, 0.25, 0.25</td>
                <td className={styles.numCell}>2.00 bits</td>
                <td className={styles.numCell}>+0.25 bits</td>
              </tr>
              <tr>
                <td>Favors moon</td>
                <td className={styles.numCell}>0.125, 0.125, 0.25, 0.50</td>
                <td className={styles.numCell}>2.625 bits</td>
                <td className={styles.numCell}>+0.875 bits</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Outside the running example:</strong> When a phone keyboard
          autocomplete expects a rare word instead of the common word you
          actually type, you spend extra taps correcting it — just as a
          mismatched model <code>Q</code> pays extra bits above{" "}
          <code>H(P)</code>.
        </p>
        <figure className={styles.figure}>
          <Image
            src={crossEntropyPenaltyImage}
            alt="Diagram titled Cross-entropy with arrows flowing left to right from True reality P at 1.75 bits and Model guess Q favoring moon into Cross-entropy: 2.625 bits shown as a stacked bar of 1.75 bits H(P) plus 0.875 extra, paired with a wrong forecast analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Cross-entropy is the total average surprise: true entropy H(P) plus
            any extra mismatch bits caused by Q disagreeing with P.
          </figcaption>
        </figure>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <dt>
              Can cross-entropy H(P, Q) ever be lower than the true entropy
              H(P)?
            </dt>
            <dd>
              No. The lowest possible cross-entropy is H(P), reached only when
              the model&apos;s probabilities Q match reality P exactly.
            </dd>
            <dt>
              If Q matches the skewed distribution P perfectly, is cross-entropy
              0?
            </dt>
            <dd>
              No. Cross-entropy equals H(P) = 1.75 bits; it is the extra
              mismatch (H(P, Q) − H(P)) that drops to 0.00 bits.
            </dd>
          </dl>
        </div>
      </section>

      <section id="next-token-loss">
        <h2 tabIndex={-1}>
          In next-token training, cross-entropy collapses to the true
          token&apos;s surprise.
        </h2>
        <p>
          During training, a language model rarely knows the full underlying
          distribution <code>P</code> for a prompt. Instead, it sees one actual
          training sentence — for example,{" "}
          <em>&ldquo;The cat sat on the mat&rdquo;</em> — where the observed
          next word is <code>&ldquo;mat&rdquo;</code>.
        </p>
        <p>
          We represent that single observed answer as a{" "}
          <strong>one-hot target</strong> <code>y = (1, 0, 0, 0)</code>: weight{" "}
          <code>1</code> on <code>mat</code> and <code>0</code> on the other
          three words. Writing <code>y = (1, 0, 0, 0)</code> does not claim{" "}
          <code>&ldquo;mat&rdquo;</code> is the only valid English word — it
          simply records which word actually occurred in this training example.
        </p>
        <p>
          Because every other weight in <code>y</code> is <code>0</code>, the
          cross-entropy sum collapses to a single term:{" "}
          <code>H(y, Q) = −log₂ Q(&ldquo;mat&rdquo;)</code>. Averaged across
          many training examples drawn from the true language distribution{" "}
          <code>P</code>, this single-example loss averages (in expectation) to
          the population cross-entropy <code>H(P, Q)</code>.
        </p>
        <div className={styles.exampleBox}>
          <h3>
            Worked example: One-hot cross-entropy on &ldquo;The cat sat on the
            mat&rdquo;
          </h3>
          <p className={styles.exampleSetup}>
            The observed next word is <code>mat</code>, giving one-hot target{" "}
            <code>y = (1, 0, 0, 0)</code>, and a model predicts{" "}
            <code>Q = (0.125, 0.125, 0.25, 0.50)</code>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Write the cross-entropy sum using y as reality
                </div>
                <div className={styles.stepEq}>
                  H(y, Q) = 1·(−log₂ Q(mat)) + 0·(−log₂ Q(bed)) + 0·(−log₂
                  Q(roof)) + 0·(−log₂ Q(moon))
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Drop every term multiplied by 0
                </div>
                <div className={styles.stepEq}>
                  H(y, Q) = −log₂ Q(&ldquo;mat&rdquo;)
                </div>
                <p className={styles.stepNote}>
                  Only the model&apos;s probability on the observed token
                  survives.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Evaluate at Q(&ldquo;mat&rdquo;) = 0.125
                </div>
                <div className={styles.stepEq}>
                  H(y, Q) = −log₂(0.125) = 3.00 bits
                </div>
                <p className={styles.stepNote}>
                  A model giving Q(&ldquo;mat&rdquo;) = 0.50 pays only
                  −log₂(0.50) = 1.00 bit.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Averaged across many training sentences
            drawn from <code>P</code>, this single-token loss converges in
            expectation to the full cross-entropy <code>H(P, Q)</code>.
          </p>
        </div>
        <div className={styles.tableWrap}>
          <table
            className={styles.dataTable}
            aria-label="Single-example cross-entropy loss as model probability on mat drops"
          >
            <thead>
              <tr>
                <th scope="col">Model probability Q(&ldquo;mat&rdquo;)</th>
                <th scope="col">
                  Single-example loss −log₂ Q(&ldquo;mat&rdquo;)
                </th>
                <th scope="col">What it signals during training</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.numCell}>0.50 (50%)</td>
                <td className={styles.numCell}>1.00 bit</td>
                <td>Moderate loss — model gave the true word a fair chance</td>
              </tr>
              <tr>
                <td className={styles.numCell}>0.125 (12.5%)</td>
                <td className={styles.numCell}>3.00 bits</td>
                <td>High loss — model was surprised by the real word</td>
              </tr>
              <tr>
                <td className={styles.numCell}>0.0625 (6.25%)</td>
                <td className={styles.numCell}>4.00 bits</td>
                <td>Steep penalty — confident wrong guesses get pushed hard</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="micro">
          Units note: Machine-learning libraries such as PyTorch typically
          compute cross-entropy with the natural logarithm (<code>ln</code>,
          measured in <strong>nats</strong>) instead of <code>log₂</code>{" "}
          (bits). Because{" "}
          <code>loss_nats = loss_bits × ln(2) ≈ 0.693 × loss_bits</code>,
          switching the base only rescales the number and never changes which
          model has the lower loss.
        </p>
        <figure className={styles.figure}>
          <Image
            src={nextTokenLossImage}
            alt="Diagram titled Next-token training loss where the prompt The cat sat on the ___ branches left to right into Model A predicting q(mat) = 0.50 and Model B predicting q(mat) = 0.125, while a separate Observed target: mat badge feeds only into the right-hand Loss: 1.0 bit and Loss: 3.0 bits chips, paired with a confident wrong bet analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Models predict from the prompt alone; the observed target is used
            only afterward to score the model&apos;s probability on the true
            word.
          </figcaption>
        </figure>
      </section>

      <Check
        id="practice"
        title="Practice: Compare surprise, entropy, and cross-entropy."
        question="A fair coin has true distribution P: Heads 0.50, Tails 0.50, so its true entropy is H(P) = 1.00 bit. A biased model predicts Q: Heads 0.25, Tails 0.75. Which statement is true?"
        options={[
          "The true entropy H(P) increases above 1.00 bit because the model is biased.",
          "Cross-entropy H(P, Q) is strictly higher than 1.00 bit because Q disagrees with P.",
          "Cross-entropy H(P, Q) equals 0.00 bits because both outcomes have nonzero probability in Q.",
          "Cross-entropy H(P, Q) is lower than 1.00 bit because the model is more confident in Tails (0.75).",
        ]}
        correct={1}
        explanation="Because Q does not match P, cross-entropy H(P, Q) exceeds the true entropy H(P) = 1.00 bit (here H(P, Q) ≈ 1.21 bits, adding about 0.21 extra mismatch bits)."
        wrongFeedback={[
          "True entropy H(P) depends only on reality P, not on the model Q. A fair coin still has H(P) = 1.00 bit no matter what the model predicts.",
          "",
          "Nonzero probabilities only keep cross-entropy finite; they do not make it zero. Cross-entropy can never drop below the true entropy H(P) = 1.00 bit.",
          "Being confident on one outcome does not lower cross-entropy when reality is 50/50: the extra penalty when Heads occurs (2 bits instead of 1) outweighs the smaller surprise on Tails.",
        ]}
      />

      <section id="lab">
        <h2 tabIndex={-1}>Explore the Surprise &amp; Cross-Entropy Lab.</h2>
        <p>
          Test how reality <code>P</code> (or a one-hot target <code>y</code>)
          and a model&apos;s prediction <code>Q</code> combine into entropy,
          cross-entropy, and extra mismatch bits. Try it in this order:
        </p>
        <ol>
          <li>
            Start with the default <strong>Skewed P</strong> and{" "}
            <strong>Flat guess</strong>: notice true entropy is{" "}
            <code>1.75 bits</code> while cross-entropy is <code>2.00 bits</code>{" "}
            (<code>+0.25</code> extra bits).
          </li>
          <li>
            Click <strong>Match P</strong> and watch extra mismatch drop to{" "}
            <code>0.00 bits</code> while cross-entropy drops from{" "}
            <code>2.00 bits</code> to <code>1.75 bits</code> (matching true
            entropy rather than falling to 0).
          </li>
          <li>
            Click <strong>Favors moon</strong> to see how putting high
            probability on a rare word spikes cross-entropy to{" "}
            <code>2.625 bits</code>.
          </li>
          <li>
            Switch reality to{" "}
            <strong>One-hot target y: &ldquo;mat&rdquo;</strong> and drag the{" "}
            <code>&ldquo;mat&rdquo;</code> slider down toward 0 to watch
            single-example training loss climb steeply.
          </li>
        </ol>
        <EntropyLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question='During next-token training on "The cat sat on the mat", the observed next word is "mat" (one-hot target y = (1, 0, 0, 0)). Model A predicts Q("mat") = 0.50, and Model B predicts Q("mat") = 0.125. Which model has the higher cross-entropy loss on this example, and why?'
        options={[
          "Model A (1.00 bit vs 0.125 bits), because higher probability creates more surprise.",
          "Both models have the same loss (1.75 bits), because cross-entropy depends only on the true corpus distribution.",
          "Model B (3.00 bits vs 1.00 bit), because assigning a lower probability to the observed token increases its surprise −log₂(q).",
          "Model A (0.50 bits vs 0.125 bits), because cross-entropy loss is simply the probability assigned to the true word.",
        ]}
        correct={2}
        explanation='With a one-hot target on "mat", cross-entropy equals −log₂ Q("mat"). Model A gets −log₂(0.50) = 1.00 bit, while Model B gets −log₂(0.125) = 3.00 bits.'
        wrongFeedback={[
          "Probability and surprise move in opposite directions: a higher probability means less surprise, not more.",
          'Only the true entropy H(P) ignores the model. On a single training example, cross-entropy loss H(y, Q) = −log₂ Q("mat") depends directly on the probability the model gave the true token.',
          "",
          "Cross-entropy loss is −log₂(q), not q itself. If loss equaled q, a worse prediction (0.125) would be rewarded with a lower loss.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>Three numbers, one lens — surprise in bits:</strong>
          </p>
          <ul>
            <li>
              <strong>Surprise I(x) = −log₂ p(x)</strong> scores one outcome:
              rarer events carry more bits, and halving probability adds 1 bit.
            </li>
            <li>
              <strong>Entropy H(P)</strong> averages surprise over reality{" "}
              <code>P</code> using <code>P</code> itself — the irreducible
              uncertainty of the true distribution.
            </li>
            <li>
              <strong>Cross-entropy H(P, Q)</strong> averages a model&apos;s
              surprise <code>−log₂ Q(x)</code> over reality <code>P</code>; it
              is always at least <code>H(P)</code>, and training language models
              minimizes it one observed token at a time via{" "}
              <code>−log₂ Q(true token)</code>.
            </li>
          </ul>
        </div>
        <p>
          Next, revisit{" "}
          <Link href="/learn/genai-basics/c2-02">
            Lesson 2.2 (How a model predicts the next token)
          </Link>{" "}
          to see how these probability distributions drive text generation, or
          return to{" "}
          <Link href="/course/mathematics-for-ai">Mathematics for AI</Link>.
        </p>
      </section>
    </LessonFrame>
  );
}
