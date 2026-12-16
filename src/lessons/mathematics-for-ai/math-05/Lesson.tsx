import Image from "next/image";
import Link from "next/link";
import distributionRulesImg from "./images/distribution-rules.webp";
import discreteVsContinuousImg from "./images/discrete-vs-continuous.webp";
import centerAndSpreadImg from "./images/center-and-spread.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { DistributionLab } from "./DistributionLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="01"
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      title="Probability distributions"
      lead="A single guess or average hides how uncertain a situation is. A probability distribution maps out every possible outcome and shows how probability is shared across all of them."
    >
      <section id="what-is-a-distribution">
        <h2 tabIndex={-1}>What a probability distribution is.</h2>
        <p>
          When an AI system routes a customer message or estimates a delivery
          time, it rarely knows the answer for sure. A{" "}
          <strong>probability distribution</strong> describes that uncertainty
          in full by showing how probability is spread across every possible
          outcome.
        </p>
        <p>
          Every probability distribution follows two rules: no probability is
          negative, and the <strong>total probability equals 1 (100%)</strong>.
          How you add up that total depends on whether the outcomes are separate
          countable values or ranges along a continuous scale.
        </p>
        <p>This lesson introduces six connected ideas in order:</p>
        <ol className={styles.roadmap}>
          <li>
            <strong>Probability distribution:</strong> a complete description of
            how probability is shared across all possible outcomes, totaling 1.
          </li>
          <li>
            <strong>Discrete distribution:</strong> a distribution over
            countable separate values whose individual probabilities sum to 1.
          </li>
          <li>
            <strong>Continuous distribution:</strong> a distribution over a
            continuous number line where probability belongs to intervals
            (ranges) rather than exact points.
          </li>
          <li>
            <strong>Density curve:</strong> the curve for a continuous
            distribution whose shaded area over a range gives that range’s
            probability.
          </li>
          <li>
            <strong>Mean (expected value):</strong> the center or balance point
            of a distribution.
          </li>
          <li>
            <strong>Standard deviation (SD):</strong> a measure of spread
            showing how far outcomes typically wander from the mean.
          </li>
        </ol>

        <div className={styles.example}>
          <strong>Running example: Parcel-support AI assistant</strong>
          <p>
            To keep the math concrete, we will follow an invented online store’s
            support assistant. It handles two uncertain jobs: routing each
            incoming message to one of four support desks (Delivery, Returns,
            Billing, Account) and estimating parcel delivery time in minutes.
          </p>
        </div>

        <p>
          Start with desk routing. Because every message goes to exactly one of
          four desks, the assistant assigns four invented probabilities that sum
          to <strong>1.00</strong>. Compare a clear message (“Where is my
          parcel?”) with an ambiguous one (“I was charged twice for a late
          parcel”):
        </p>

        <table className={styles.deskTable}>
          <thead>
            <tr>
              <th>Support desk</th>
              <th>Clear message</th>
              <th>Ambiguous message</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Delivery</td>
              <td>0.70</td>
              <td>0.35</td>
            </tr>
            <tr>
              <td>Returns</td>
              <td>0.15</td>
              <td>0.15</td>
            </tr>
            <tr>
              <td>Billing</td>
              <td>0.10</td>
              <td>0.40</td>
            </tr>
            <tr>
              <td>Account</td>
              <td>0.05</td>
              <td>0.10</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td>1.00</td>
              <td>1.00</td>
            </tr>
          </tfoot>
        </table>

        <p>
          Reporting only the top desk (“Delivery” or “Billing”) hides the rest
          of the story. For the clear message, 0.70 sits on Delivery and 0.30 is
          left over; for the ambiguous message, Billing (0.40) and Delivery
          (0.35) are nearly tied.
        </p>
        <p>
          <strong>Everyday example:</strong> Rolling a fair six-sided die gives
          six countable outcomes (1 through 6), each with probability 1/6, which
          adds up to 1.
        </p>

        <figure className={styles.figure}>
          <Image
            src={distributionRulesImg}
            alt="Three-band infographic titled Probability distribution. Left card Discrete example: 4 desks lists Delivery, Returns, Billing, Account, pointing right to Probability shares bars Delivery 0.70, Returns 0.15, Billing 0.10, Account 0.05, pointing right to Sum = 1.00. Bottom cards show Analogy splitting one whole pie and Key takeaways that no share is negative and total probability equals 1.00."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            In this discrete example, four non-negative shares divide one whole
            total of 1.00 across all four desks.
          </figcaption>
        </figure>
      </section>

      <section id="discrete-vs-continuous">
        <h2 tabIndex={-1}>Discrete bars vs. continuous curves.</h2>
        <p>
          One criterion separates the two main kinds of probability
          distributions: whether the outcomes are{" "}
          <strong>countable separate values</strong> or{" "}
          <strong>values along a continuous number line</strong> where
          probability is measured over intervals.
        </p>

        <div className={styles.compareGrid}>
          <div className={styles.compareCard}>
            <h3>Discrete distribution</h3>
            <p>
              Outcomes are countable separate values you can list one by one,
              like the four support desks or a die roll.
            </p>
            <p>
              Each outcome gets its own probability between 0 and 1, and the bar
              heights sum to 1. In math, the rule mapping each value to its
              probability is called a{" "}
              <strong>probability mass function (PMF)</strong>.
            </p>
          </div>
          <div className={styles.compareCard}>
            <h3>Continuous distribution</h3>
            <p>
              Outcomes can fall anywhere on a continuous scale, like delivery
              time in minutes (28.4 min, 31.72 min, and so on).
            </p>
            <p>
              In a continuous distribution, probability is the{" "}
              <strong>shaded area</strong> over a range under a{" "}
              <strong>probability density function (PDF)</strong> whose total
              area equals 1. Because any single exact point—like 30.000…
              minutes—has zero width, it encloses zero area (
              <strong>probability 0</strong>).
            </p>
          </div>
        </div>

        <p>
          A common surprise is that the height of a density curve is{" "}
          <strong>density</strong> (probability per unit of width), not
          probability itself. On a very narrow range, density height can even go
          above 1 as long as the total area under the whole curve stays 1.
        </p>
        <p>
          <strong>Everyday example:</strong> Counting how many coffees a café
          sells in an hour is discrete (0, 1, 2, …). Measuring the exact outdoor
          temperature at noon is continuous, so you ask for the probability of a
          range such as 18°C to 22°C.
        </p>
        <p>
          <strong>Real-world boundary note:</strong> Software often rounds
          continuous measurements—such as recording delivery time to the nearest
          whole minute—which turns them into discrete buckets. Choosing a
          discrete or continuous distribution is a modeling choice based on how
          you treat the values.
        </p>

        <figure className={styles.figure}>
          <Image
            src={discreteVsContinuousImg}
            alt="Three-band infographic titled Discrete vs. continuous. Left card Discrete shows four separated bars 0.70, 0.15, 0.10, 0.05 with Bars sum to 1.00. Right card Continuous shows a smooth bell curve with shaded 25 to 35 min band labeled Area = probability and Total area = 1.00. Bottom cards show Analogy separate steps vs. a smooth ramp and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Discrete distributions place probability on separate bars;
            continuous distributions measure probability as area over a range.
          </figcaption>
        </figure>
      </section>

      <section id="center-and-spread">
        <h2 tabIndex={-1}>Center and spread: why the average is not enough.</h2>
        <p>
          To summarize a numeric distribution’s location and typical spread,
          look at two numbers together: its <strong>center</strong> and its{" "}
          <strong>spread</strong> (though other shape details can still matter).
        </p>
        <p>
          The <strong>mean</strong> (also called the{" "}
          <strong>expected value</strong>) is the balance point of the
          distribution—the long-run average if you repeated the process many
          times. The <strong>standard deviation (SD)</strong> measures typical
          spread around that mean.
        </p>

        <div className={styles.example}>
          <strong>Worked example: Two couriers, same 30-minute mean</strong>
          <p className={styles.exampleSetup}>
            Our parcel assistant models two couriers with simplified Normal
            (bell-shaped) curves, both averaging <strong>30 minutes</strong>, so
            standard deviation (SD) decides how predictable each one is.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Find Express courier’s ±1 SD and ±2 SD ranges (mean 30 min, SD
                  3 min)
                </div>
                <div className={styles.stepEq}>
                  ±1 SD (≈ 68%): 30 ± 3 = 27–33 min
                </div>
                <div className={styles.stepEq}>
                  ±2 SD (≈ 95%): 30 ± 6 = 24–36 min
                </div>
                <p className={styles.stepNote}>
                  A small standard deviation packs almost all delivery times
                  close to 30 minutes.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Find Standard courier’s ±1 SD and ±2 SD ranges (mean 30 min,
                  SD 10 min)
                </div>
                <div className={styles.stepEq}>
                  ±1 SD (≈ 68%): 30 ± 10 = 20–40 min
                </div>
                <div className={styles.stepEq}>
                  ±2 SD (≈ 95%): 30 ± 20 = 10–50 min
                </div>
                <p className={styles.stepNote}>
                  Same 30-minute mean, yet typical deliveries swing much wider
                  around the center.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compare both couriers inside the same 25–35 min window
                </div>
                <div className={styles.stepEq}>
                  Express: 90.4% of area (±1.67 SD) vs. Standard: 38.3% of area
                  (±0.50 SD)
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Matching means does not mean matching
            predictability—a smaller SD keeps far more probability near the
            center.
          </p>
        </div>

        <p>
          That 68% / 95% pattern is a property of Normal bell curves
          specifically, not every distribution shape. Also note a modeling
          simplification: a mathematical Normal curve stretches below 0 minutes
          (impossible for a real delivery), though here the area below 0 is tiny
          (under 0.0001% for SD 3 and about 0.13% for SD 10).
        </p>
        <p>
          <strong>Everyday example:</strong> Two bus routes can both have an
          average observed passenger wait of 15 minutes, yet on one route
          passengers wait 14 to 16 minutes while on the other waits swing from 5
          to 25 minutes.
        </p>
        <p>
          <strong>Why this matters in AI:</strong> Many AI models output a
          discrete distribution over a list of choices—such as predicting the
          next piece of text (a token) or choosing a category label—so the
          shares sum to 1. A sharply peaked distribution signals higher model
          confidence (which can still be misplaced), while a flatter
          distribution signals ambiguity across choices. Other models, such as
          forecasting tools or image generators that add and remove random
          noise, use continuous distributions like the Normal curve to represent
          ranges of plausible values.
        </p>

        <figure className={styles.figure}>
          <Image
            src={centerAndSpreadImg}
            alt="Three-band schematic infographic titled Center and spread. Middle chart overlays two symmetric bell curves centered on a vertical dashed line Mean: 30 min: a tall narrow green curve labeled SD 3 min and a short wide blue curve labeled SD 10 min, with pill Each curve's area = 1.00. Bottom cards show Analogy two archers aiming at the same center and Key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Schematic illustration (not to exact vertical scale): both curves
            enclose an area of 1.00 around 30 minutes, and a smaller spread
            packs more area closer to the center.
          </figcaption>
        </figure>

        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl className={styles.qaList}>
            <div>
              <dt>Can a continuous density curve ever go higher than 1?</dt>
              <dd>
                Yes. The curve’s height is density, not probability. A narrow
                curve can rise above 1 as long as the total area under the curve
                equals 1.
              </dd>
            </div>
            <div>
              <dt>
                If two distributions have the same mean, are they equally
                predictable?
              </dt>
              <dd>
                No. For Normal bell curves with the same mean, a smaller
                standard deviation packs more probability near the mean, while a
                larger standard deviation spreads it further out.
              </dd>
            </div>
            <div>
              <dt>
                Does a 0.70 bar mean the assistant is guaranteed to be right?
              </dt>
              <dd>
                No. A 0.70 share still leaves 0.30 across the other desks—and
                whether 0.70 matches real-world accuracy is a calibration
                question covered in Lesson 5.3.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="explore-distributions">
        <h2 tabIndex={-1}>Explore probability distributions.</h2>
        <div className={styles.example}>
          <strong>Worked example: Tracing one +0.10 boost by hand</strong>
          <p className={styles.exampleSetup}>
            Before you click in the lab, trace what happens when you boost{" "}
            <strong>Delivery</strong> by <strong>+0.10</strong> from{" "}
            <strong>Clear message</strong> (Delivery 0.70, Returns 0.15, Billing
            0.10, Account 0.05).
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add +0.10 to Delivery and find the remaining share for the
                  other three desks
                </div>
                <div className={styles.stepEq}>
                  Delivery: 0.70 + 0.10 = 0.80 | Remaining: 1.00 − 0.80 = 0.20
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Scale the other three desks proportionally from 0.30 down to
                  0.20 (factor 2/3)
                </div>
                <div className={styles.stepEq}>
                  Returns: 0.15 × 2/3 = 0.10 | Billing: 0.10 × 2/3 ≈ 0.07 |
                  Account: 0.05 × 2/3 ≈ 0.03
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Check that all four shares still total 1.00
                </div>
                <div className={styles.stepEq}>
                  0.80 + 0.10 + 0.07 + 0.03 = 1.00
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Boosting one outcome always draws
            probability from the others so the total stays locked at 1.00.
          </p>
        </div>
        <p>Try the lab in this order:</p>
        <ol className={styles.tryList}>
          <li>
            In <strong>1. Discrete: support desks</strong>, switch between{" "}
            <strong>Clear message</strong>, <strong>Ambiguous message</strong>,
            and <strong>Even split</strong>, and watch the sum stay at 1.00.
          </li>
          <li>
            Reselect <strong>Clear message</strong>, click{" "}
            <strong>+0.10</strong> on Delivery to confirm the worked example
            above, then keep clicking to see what happens when a desk reaches
            1.00.
          </li>
          <li>
            Switch to <strong>2. Continuous: delivery time</strong> and compare{" "}
            <strong>Express (mean 30, SD 3)</strong> with{" "}
            <strong>Standard (mean 30, SD 10)</strong> on the{" "}
            <strong>25–35 min</strong> window.
          </li>
          <li>
            Select <strong>30–30 min (exact point)</strong> to verify why one
            exact continuous value has 0.0% shaded area even right at the peak.
          </li>
        </ol>
        <p className={styles.disclosure}>
          <strong>Simulation note:</strong> The desk probabilities and courier
          Normal curves below are invented illustrative examples using standard
          Normal-curve math, not live courier data or a production AI model.
        </p>
        <DistributionLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="Two courier services both follow a simplified Normal delivery-time distribution with a mean of 30 minutes. Express has a standard deviation of 3 minutes, and Standard has a standard deviation of 10 minutes. Which statement best compares their probabilities of delivering between 21 and 39 minutes?"
        options={[
          "Both services have the same probability between 21 and 39 minutes because both have a mean of 30 minutes.",
          "Standard has the higher probability between 21 and 39 minutes because a larger standard deviation covers a wider range of times.",
          "Express has the higher probability between 21 and 39 minutes because a smaller standard deviation keeps more area near 30 minutes.",
          "Neither service has a probability between 21 and 39 minutes because continuous distributions only assign probability to exact single times like 30.0 minutes.",
        ]}
        correct={2}
        explanation="For Express, 21 to 39 minutes spans ±3 standard deviations around 30 minutes (about 99.7% of its area). For Standard, the same window spans only ±0.9 standard deviations (about 63.2% of its area)."
        wrongFeedback={[
          "The mean only marks the center. Standard deviation controls how much of the total area of 1.00 sits near that center.",
          "A larger standard deviation pushes the fixed total area of 1.00 farther into the outer tails, leaving less area inside 21 to 39 minutes.",
          "",
          "It is the opposite: in a continuous distribution, a single exact time has zero area (0% probability), while a range like 21 to 39 minutes has positive area.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeawayBox}>
          <ul>
            <li>
              <strong>
                A distribution shows the whole uncertainty picture:
              </strong>{" "}
              every probability is non-negative and the total across all
              possibilities equals 1.
            </li>
            <li>
              <strong>Discrete vs. continuous:</strong> discrete distributions
              assign probabilities to countable separate outcomes (summing to
              1); continuous distributions measure probability as area over
              ranges under a density curve (total area 1).
            </li>
            <li>
              <strong>Always pair center with spread:</strong> two distributions
              can share the exact same mean yet have very different
              predictability depending on their spread and shape.
            </li>
          </ul>
          <p>
            Next, see how predicted probabilities are checked against real-world
            outcomes in{" "}
            <Link className="text-link" href="/learn/genai-basics/c5-03">
              Lesson 5.3: Probability and uncertainty
            </Link>
            .
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
