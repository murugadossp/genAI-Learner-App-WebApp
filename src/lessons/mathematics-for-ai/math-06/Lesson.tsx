import Image from "next/image";
import Link from "next/link";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { SamplingLab } from "./SamplingLab";
import populationVsSampleImg from "./population-vs-sample.webp";
import samplingErrorSizeImg from "./sampling-error-size.webp";
import samplingBiasImg from "./sampling-bias.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
      number="M6.1"
      title="Statistics and sampling"
      lead="See how numbers from a small sample estimate a whole group, why more random draws narrow chance spread, and why more data cannot fix a skewed selection method."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Why statistics and sampling matter</h2>
        <p>
          In AI, we rarely get to measure every user, prompt, or ticket in the
          real world. Instead, we collect a smaller sample and calculate numbers
          from it to estimate what the full group looks like.
        </p>
        <p>
          This lesson introduces four connected ideas in order, using one
          illustrative example throughout.
        </p>

        <div className={styles.roadmapGrid}>
          <div className={styles.roadmapCard}>
            <strong>1. Population &amp; parameter</strong>
            <p>The full group you care about and its true summary number.</p>
          </div>
          <div className={styles.roadmapCard}>
            <strong>2. Sample &amp; statistic</strong>
            <p>A collection of draws and the summary number you calculate.</p>
          </div>
          <div className={styles.roadmapCard}>
            <strong>3. Sampling error</strong>
            <p>
              Chance sample-to-sample variation that shrinks with more draws.
            </p>
          </div>
          <div className={styles.roadmapCard}>
            <strong>4. Sampling bias</strong>
            <p>A systematic shift in where repeated estimates center.</p>
          </div>
        </div>

        <div className={styles.exampleBox}>
          <strong>Running example: Calculating the true population mean</strong>
          <p className={styles.exampleSetup}>
            Suppose an AI support assistant handles{" "}
            <strong>1,000 weekly tickets</strong>: 600 quick tickets (60%)
            taking <strong>2 min</strong> each, and 400 complex tickets (40%)
            taking <strong>7 min</strong> each.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Add total resolution time across all 1,000 tickets
                </div>
                <div className={styles.stepEq}>
                  600 × 2 min + 400 × 7 min = 1,200 + 2,800 = 4,000 min
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Divide by 1,000 tickets to get the true average (mean)
                </div>
                <div className={styles.stepEq}>
                  4,000 min / 1,000 tickets = 4.0 min
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Sampling rule:</strong> Throughout this lesson, we draw
            tickets <strong>independently with replacement</strong> (each draw
            picks a ticket and puts it back, so every draw uses the same
            selection probabilities and earlier draws do not affect later ones).
          </p>
        </div>
      </section>

      <section id="population-sample">
        <h2 tabIndex={-1}>Population vs. sample</h2>
        <p>
          A <strong>population</strong> is the complete group you want to learn
          about, and a <strong>parameter</strong> is a true numerical summary of
          that whole group. A <strong>sample</strong> is a collection of draws
          taken from the population, and a <strong>statistic</strong> is a
          numerical summary (such as a sample mean) calculated from that sample
          to estimate the parameter.
        </p>

        <div className={styles.exampleBox}>
          <strong>
            Worked example: Population parameter vs. one 10-draw sample
          </strong>
          <p className={styles.exampleSetup}>
            Take one fair random sample of <strong>10 draws</strong> (with
            replacement) from our 1,000-ticket population and get 7 quick
            tickets and 3 complex tickets.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Identify the fixed population parameter across all 1,000
                  tickets
                </div>
                <div className={styles.stepEq}>Population mean = 4.0 min</div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Sum the resolution times in the 10-draw sample
                </div>
                <div className={styles.stepEq}>
                  7 × 2 min + 3 × 7 min = 14 + 21 = 35 min
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Divide by 10 draws to get the sample statistic
                </div>
                <div className={styles.stepEq}>
                  Sample mean = 35 min / 10 = 3.5 min
                </div>
                <p className={styles.stepNote}>
                  3.5 min is a single sample estimate of the true 4.0 min
                  parameter.
                </p>
              </div>
            </li>
          </ol>
        </div>

        <div className={styles.everydayBox}>
          <p>
            <strong>Everyday example:</strong> Tasting one spoonful of soup from
            a pot lets you estimate how salty the whole pot is without drinking
            every drop. That analogy only works when the pot is well stirred so
            every ingredient has a fair chance of landing on the spoon.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={populationVsSampleImg}
            alt="Diagram titled Population vs. sample showing a population of 1,000 tickets (600 quick, 400 complex) with true mean 4.0 min connected by a right-pointing arrow labeled Random draws to a sample of 10 draws (7 quick, 3 complex) with sample mean 3.5 min, plus a stirred soup pot analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            A population parameter describes the entire group; a sample
            statistic estimates it from one collection of draws.
          </figcaption>
        </figure>

        <Check
          title="Quick check: parameter or statistic?"
          question="In our 1,000-ticket week, the average resolution time across all 1,000 tickets is 4.0 min, and the average of one 10-draw sample is 3.5 min. Which label matches 3.5 min?"
          options={[
            "A population parameter, because it summarizes the entire week.",
            "A sample statistic, because it is calculated from one sample of draws.",
            "The sampling bias, because 3.5 min is lower than 4.0 min.",
          ]}
          correct={1}
          explanation="3.5 min is a sample statistic because it summarizes the 10-draw sample used to estimate the 4.0 min population parameter."
          wrongFeedback={[
            "4.0 min is the population parameter across all 1,000 tickets; 3.5 min comes from only 10 draws.",
            "",
            "A single random sample landing below 4.0 min is chance variation, not systematic bias.",
          ]}
        />
      </section>

      <section id="sampling-error">
        <h2 tabIndex={-1}>Sampling error and sample size</h2>
        <p>
          <strong>Sampling error</strong> is the chance sample-to-sample
          variation of a sample statistic simply because a sample is a finite
          collection of draws. Even with fair random draws, one sample can land
          below the true mean, another above it, and another right on it.
        </p>
        <p>
          Increasing the number of draws per sample shrinks the typical
          sample-to-sample spread around the center (the long-run average of
          repeated samples). That is a pattern across repeated samples, not a
          guarantee that every single larger sample beats a lucky smaller one.
        </p>

        <div className={styles.exampleBox}>
          <strong>
            Worked example: Comparing 10-draw and 100-draw sample means
          </strong>
          <p className={styles.exampleSetup}>
            Using fair random draws from our 1,000-ticket population (true mean{" "}
            <strong>4.0 min</strong>), compare how sample means vary at two
            sample sizes.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Calculate three separate 10-draw samples
                </div>
                <div className={styles.stepEq}>
                  7 quick, 3 complex → (14 + 21) / 10 = 3.5 min
                </div>
                <div className={styles.stepEq}>
                  5 quick, 5 complex → (10 + 35) / 10 = 4.5 min
                </div>
                <div className={styles.stepEq}>
                  6 quick, 4 complex → (12 + 28) / 10 = 4.0 min
                </div>
                <p className={styles.stepNote}>
                  With only 10 draws, swapping a single ticket shifts the mean
                  by 0.50 min.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Calculate a 100-draw sample (59 quick, 41 complex)
                </div>
                <div className={styles.stepEq}>
                  (59 × 2 + 41 × 7) / 100 = (118 + 287) / 100 = 4.05 min
                </div>
                <p className={styles.stepNote}>
                  With 100 draws, one extra complex ticket shifts the mean by
                  only 0.05 min.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Across repeated fair samples, 100-draw
            means cluster much more tightly around 4.0 min than 10-draw means.
          </p>
        </div>

        <div className={styles.everydayBox}>
          <p>
            <strong>Everyday example:</strong> Flip a fair coin 10 times and
            getting 70% heads is common. Across repeated trials, the share of
            heads in 100 flips varies much less around 50% than in 10 flips.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={samplingErrorSizeImg}
            alt="Diagram titled Sampling error and sample size comparing two stacked dot plots on a shared 2.0 to 7.0 min scale with a dashed line at True mean 4.0 min: Repeated samples (10 draws) has a wide illustrative spread, connected by a downward arrow labeled More draws to Repeated samples (100 draws) with a tighter spread around 4.0 min, plus a coin-flip analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Across repeated fair random samples on the same 2.0 to 7.0 min
            scale, more draws per sample reduce typical sample-to-sample spread.
          </figcaption>
        </figure>

        <Check
          title="Quick check: what does a larger sample change?"
          question="You switch from taking repeated fair random samples of 10 draws to repeated fair random samples of 100 draws (with replacement) from the same 1,000-ticket population. What typically changes?"
          options={[
            "Repeated sample means cluster more tightly around 4.0 min.",
            "Every single 100-draw sample is guaranteed to equal 4.0 min exactly.",
            "The true population mean moves closer to the sample mean.",
          ]}
          correct={0}
          explanation="Larger random samples reduce the typical sample-to-sample spread of sample means around the true 4.0 min parameter."
          wrongFeedback={[
            "",
            "Larger samples shrink typical spread, but chance variation still makes individual sample means differ from 4.0 min.",
            "The population parameter is fixed at 4.0 min; changing sample size only changes how tightly sample statistics cluster around it.",
          ]}
        />
      </section>

      <section id="sampling-bias">
        <h2 tabIndex={-1}>Sampling bias</h2>
        <p>
          <strong>Sampling bias</strong> is a systematic gap between the center
          (long-run average) of repeated sample estimates and the true
          population parameter. It happens here when the selection method makes
          some members of the population more or less likely to be chosen.
        </p>
        <p>
          Chance sample-to-sample variation (sampling error) still occurs inside
          a biased method around its own shifted center. Adding more draws from
          a biased source narrows that spread around the wrong center instead of
          closing the bias gap.
        </p>

        <div className={styles.exampleBox}>
          <strong>
            Worked example: Computing the bias gap from a skewed widget
          </strong>
          <p className={styles.exampleSetup}>
            Suppose your evaluation script only logs tickets from the{" "}
            <strong>quick-help chat widget</strong>, where 90% of tickets are
            quick (2 min) and 10% are complex (7 min).
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute one 200-draw sample from the widget (180 quick, 20
                  complex)
                </div>
                <div className={styles.stepEq}>
                  (180 × 2 + 20 × 7) / 200 = (360 + 140) / 200 = 2.50 min
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Find the long-run center of repeated widget samples
                </div>
                <div className={styles.stepEq}>
                  0.9 × 2 min + 0.1 × 7 min = 1.8 + 0.7 = 2.5 min
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Subtract the true 4.0 min population mean to get the bias gap
                </div>
                <div className={styles.stepEq}>
                  2.5 min − 4.0 min = −1.5 min
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <strong>Takeaway:</strong> Across repeated 200-draw samples,
            estimates cluster tightly around <strong>2.5 min</strong>—a
            persistent <strong>−1.5 min</strong> bias gap below the true 4.0 min
            mean.
          </p>
        </div>

        <div className={styles.everydayBox}>
          <p>
            <strong>Everyday example:</strong> Polling only people leaving a gym
            at 6 AM to estimate a city&apos;s average daily exercise time
            systematically excludes most residents. Surveying 5,000 people at
            that same door still leaves the selection bias in place.
          </p>
        </div>

        <figure className={styles.figure}>
          <Image
            src={samplingBiasImg}
            alt="Diagram titled Sampling bias showing a card for Biased source (quick-help widget) with 90% quick and 10% complex connected by a right-pointing arrow labeled Repeat samples of 200 draws to a number line from 2.0 to 7.0 min where Biased estimates (~2.5 min) cluster tightly to the left of True mean 4.0 min with a bracket labeled Bias gap, plus a 6 AM gym poll analogy and key takeaways."
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <figcaption className="micro">
            Increasing draws from a skewed source narrows spread around 2.5 min
            instead of moving estimates toward the true 4.0 min mean.
          </figcaption>
        </figure>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Sampling Lab</h2>
        <p>
          Test how sampling method and sample size affect repeated sample means
          on our 1,000-ticket example. Changing the method or draws per sample
          clears previous bars so each setting stays separate.
        </p>
        <ol className={styles.stepsList}>
          <li>
            Keep <strong>Fair random sample</strong> and{" "}
            <strong>10 draws</strong> selected, then click{" "}
            <strong>Draw 20 samples</strong>. Notice how wide the histogram
            spreads around 4.0 min.
          </li>
          <li>
            Switch to <strong>100 draws</strong> and click{" "}
            <strong>Draw 20 samples</strong> again. Watch the bars tighten
            around 4.0 min.
          </li>
          <li>
            Switch to <strong>Biased draw (quick-help widget)</strong> with{" "}
            <strong>100 draws</strong> and click{" "}
            <strong>Draw 20 samples</strong>. Notice the tight cluster stays
            stuck near 2.5 min, far from 4.0 min.
          </li>
        </ol>

        <SamplingLab />
      </section>

      <Check
        id="check"
        title="Check your understanding"
        question="A team wants to estimate the true 4.0 min mean across all 1,000 weekly tickets. Their script takes 100 independent draws (with replacement) from the quick-help chat widget, where 90% of tickets take 2 min and 10% take 7 min (widget center: 2.5 min). What happens if they increase to 400 independent draws from that same widget?"
        options={[
          "Repeated sample means will shift close to the true 4.0 min because 400 draws is large.",
          "Random spread from sample to sample will grow wider because there are more draws.",
          "Repeated sample means will have less random spread, while staying centered around 2.5 min.",
          "Both sampling error and sampling bias will drop to zero.",
        ]}
        correct={2}
        explanation="Increasing independent draws reduces sampling error (less sample-to-sample spread), but the selection method stays skewed, so repeated estimates stay centered around 2.5 min instead of 4.0 min."
        wrongFeedback={[
          "More draws from the same skewed widget cannot shift the center from 2.5 min to 4.0 min.",
          "Increasing the number of independent draws narrows sample-to-sample spread; the problem here is that the center stays biased at 2.5 min.",
          "",
          "Larger samples reduce random spread without eliminating it completely, and they do not fix sampling bias at all.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you</h2>
        <div className={styles.takeawayCard}>
          <p>
            <strong>Three checks before trusting any sample statistic:</strong>
          </p>
          <ul>
            <li>
              <strong>Name the population and parameter:</strong> a sample
              statistic only estimates the group it was actually drawn from.
            </li>
            <li>
              <strong>Use sample size for spread:</strong> more fair random
              draws shrink typical sample-to-sample variation.
            </li>
            <li>
              <strong>Fix selection bias first:</strong> collecting more data
              from a skewed source only narrows estimates around the wrong
              center.
            </li>
          </ul>
          <p>
            Ready to apply this to real AI datasets? Pair this lesson with{" "}
            <Link className={styles.pairLink} href="/learn/genai-basics/c5-01">
              Collecting representative data (5.1)
            </Link>
            .
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
