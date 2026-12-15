import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { VectorSimilarityLab } from "./VectorSimilarityLab";
import vectorLengthImg from "./images/vector-length-direction.webp";
import dotVsCosineImg from "./images/dot-vs-cosine.webp";
import distanceNormImg from "./images/distance-and-normalization.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="01"
      title="Vectors and similarity"
      lead="AI models compare items by turning them into lists of numbers called vectors. Here is how length, dot product, cosine similarity, and Euclidean distance work—and why they can rank the same candidates differently."
      chapter={{
        label: "Mathematics for AI",
        href: "/course/mathematics-for-ai",
      }}
    >
      <section id="vectors">
        <div className="eyebrow">01 · Vector basics</div>
        <h2>Vectors have direction and length.</h2>
        <p>
          Before an AI system can decide which two items are similar, it needs a
          way to measure them mathematically. We will build four connected ideas
          in order:
        </p>
        <div className={styles.roadmap}>
          <div className={styles.roadmapTitle}>Lesson roadmap</div>
          <ol className={styles.roadmapList}>
            <li>
              <strong>Vectors and length:</strong> an ordered list of numbers
              pictured as an arrow from{" "}
              <span className={styles.mono}>(0, 0)</span>.
            </li>
            <li>
              <strong>Dot product:</strong> a score that mixes direction and
              both vector lengths.
            </li>
            <li>
              <strong>Cosine similarity:</strong> a score from{" "}
              <span className={styles.mono}>−1</span> to{" "}
              <span className={styles.mono}>+1</span> that isolates direction
              only.
            </li>
            <li>
              <strong>Euclidean distance and normalization:</strong> tip-to-tip
              gap, and how scaling to length{" "}
              <span className={styles.mono}>1</span> aligns all three rankings.
            </li>
          </ol>
        </div>

        <p>
          Picture a compass step: it tells you both which way to walk and how
          far to go. In maths, a <strong>vector</strong> is an ordered list of
          numbers—called <strong>coordinates</strong>—that we can draw as an
          arrow starting at the <strong>origin</strong>{" "}
          <span className={styles.mono}>(0, 0)</span>.
        </p>
        <p>
          The arrow&apos;s straight-line size is its{" "}
          <strong>Euclidean length</strong> (also called its magnitude or norm),
          written <span className={styles.mono}>‖v‖</span>. For a 2D vector{" "}
          <span className={styles.mono}>v = (x, y)</span>, length follows the
          Pythagorean theorem:
        </p>
        <div className={styles.formulaBlock}>‖v‖ = √(x² + y²)</div>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>Running example</div>
          <p>
            Imagine illustrative 2D reader-taste vectors{" "}
            <span className={styles.mono}>(Sci-Fi, Comedy)</span> from{" "}
            <span className={styles.mono}>−10</span> (dislikes) through{" "}
            <span className={styles.mono}>0</span> (neutral) to{" "}
            <span className={styles.mono}>+10</span> (likes). Reference reader{" "}
            <span className={styles.mono}>q = (3, 4)</span> has length{" "}
            <span className={styles.mono}>‖q‖ = √(3² + 4²) = √25 = 5</span>.
          </p>
          <p>
            Reader <span className={styles.mono}>a = (6, 8)</span> is{" "}
            <span className={styles.mono}>2 × q</span>, so its length doubles to{" "}
            <span className={styles.mono}>‖a‖ = √(6² + 8²) = 10</span> while its
            direction stays identical. Multiplying by a positive number changes
            length without changing direction; multiplying by a negative number
            flips direction, and multiplying by{" "}
            <span className={styles.mono}>0</span> gives{" "}
            <span className={styles.mono}>(0, 0)</span> with no direction.
          </p>
        </div>

        <p>
          Outside AI, walking 3 blocks east and 4 blocks north puts you 5 blocks
          straight-line from where you started. Real AI embeddings typically use
          hundreds or thousands of learned coordinates rather than two
          hand-labeled scores, yet the same length rule applies by summing
          squares across every coordinate.
        </p>

        <figure className={styles.figure}>
          <Image
            src={vectorLengthImg}
            alt="Infographic: Vector: direction and length. Ordered numbers form an arrow from (0, 0). On a coordinate grid from (0, 0), shorter arrow q = (3, 4) with Length 5 and longer arrow a = (6, 8) with Length 10 point along the exact same straight line labeled Same direction. Analogy: Like a compass step: direction plus distance. Key takeaways: A vector is an ordered list of numbers; Positive scaling changes length, not direction."
            sizes="(max-width: 820px) 100vw, 760px"
          />
          <figcaption className="micro">
            Two vectors can point in the exact same direction while having
            different lengths.
          </figcaption>
        </figure>
      </section>

      <section id="dot-cosine">
        <div className="eyebrow">02 · Alignment vs. length</div>
        <h2>
          Dot product mixes alignment and length; cosine isolates direction.
        </h2>
        <p>
          For two 2D vectors <span className={styles.mono}>a = (a₁, a₂)</span>{" "}
          and <span className={styles.mono}>b = (b₁, b₂)</span>, the{" "}
          <strong>dot product</strong> multiplies matching coordinates (first
          with first, second with second) and adds the products into a single
          number:
        </p>
        <div className={styles.formulaBlock}>a · b = a₁b₁ + a₂b₂</div>
        <p>
          For two non-zero vectors, the dot product also equals{" "}
          <span className={styles.mono}>‖a‖ × ‖b‖ × cos(θ)</span>, where{" "}
          <span className={styles.mono}>θ</span> is the angle between the two
          arrows and <span className={styles.mono}>cos(θ)</span> measures how
          closely their directions align. The sign of the dot product gives a
          quick directional check:
        </p>
        <ul className={styles.bulletList}>
          <li>
            <strong>Positive (&gt; 0):</strong> angle below 90° (from 0°, exact
            same direction, through acute angles), pointing in the same general
            direction. Making a vector longer increases the dot product.
          </li>
          <li>
            <strong>Zero (= 0):</strong> perpendicular (90°). Scaling either
            vector keeps the dot product at{" "}
            <span className={styles.mono}>0</span>.
          </li>
          <li>
            <strong>Negative (&lt; 0):</strong> angle above 90° (from obtuse
            angles through 180°, exact opposite direction), pointing in opposite
            general directions. Making a vector longer makes the dot product
            more negative.
          </li>
        </ul>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>Step 1 · Raw dot product</div>
          <p>
            Compare reference <span className={styles.mono}>q = (3, 4)</span>{" "}
            (length <span className={styles.mono}>5</span>) against two
            candidates: <span className={styles.mono}>b = (4, 3)</span> (length{" "}
            <span className={styles.mono}>5</span>) and{" "}
            <span className={styles.mono}>e = (10, 0)</span> (length{" "}
            <span className={styles.mono}>10</span>).
          </p>
          <p>
            <span className={styles.mono}>q · b = 3×4 + 4×3 = 24</span>, while{" "}
            <span className={styles.mono}>q · e = 3×10 + 4×0 = 30</span>. On raw
            dot product, <span className={styles.mono}>e</span> outscores{" "}
            <span className={styles.mono}>b</span>.
          </p>
        </div>

        <p>
          Does <span className={styles.mono}>e</span> really point closer to{" "}
          <span className={styles.mono}>q</span> than{" "}
          <span className={styles.mono}>b</span> does? To check direction alone,
          divide the dot product by both lengths to isolate{" "}
          <strong>cosine similarity</strong>, written{" "}
          <span className={styles.mono}>cos(θ)</span> or{" "}
          <span className={styles.mono}>cos(a, b)</span>:
        </p>
        <div className={styles.formulaBlock}>
          cos(θ) = (a · b) / (‖a‖ × ‖b‖)
        </div>
        <p>
          Cosine similarity ranges from <span className={styles.mono}>−1</span>{" "}
          (exact opposite, 180°) through <span className={styles.mono}>0</span>{" "}
          (perpendicular, 90°) to <span className={styles.mono}>+1</span> (exact
          same direction, 0°). Because it divides by vector length, it is
          undefined if either vector is the zero vector{" "}
          <span className={styles.mono}>(0, 0)</span>.
        </p>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Step 2 · Cosine similarity flips the ranking
          </div>
          <p>
            <span className={styles.mono}>cos(q, b) = 24 / (5 × 5) = 0.96</span>{" "}
            (angle ≈ 16.3°), whereas{" "}
            <span className={styles.mono}>
              cos(q, e) = 30 / (5 × 10) = 0.60
            </span>{" "}
            (angle ≈ 53.1°).
          </p>
          <p>
            <span className={styles.mono}>b</span> points much closer to{" "}
            <span className={styles.mono}>q</span>&apos;s direction. Candidate{" "}
            <span className={styles.mono}>e</span> won on raw dot product only
            because its length (<span className={styles.mono}>10</span>) is
            twice <span className={styles.mono}>b</span>&apos;s length (
            <span className={styles.mono}>5</span>) at an acute angle.
          </p>
        </div>

        <p>
          A plain everyday case is comparing document keyword counts: a short
          note with 3 tech and 4 sports terms and a longer article with 6 tech
          and 8 sports terms have the exact same topic proportions (
          <span className={styles.mono}>cos = 1.00</span>), even though the
          longer article has twice the counts.
        </p>

        <figure className={styles.figure}>
          <Image
            src={dotVsCosineImg}
            alt="Infographic: Dot product vs cosine similarity. Dividing by vector lengths isolates direction. Two comparison cards plot q = (3, 4), b = (4, 3), and e = (10, 0). Dot product card shows q · e = 30 beating q · b = 24. Cosine similarity card shows angle arcs where cos(q, b) = 0.96 beats cos(q, e) = 0.60. Analogy: Like matching topic proportions regardless of article length. Key takeaways: Dot product depends on length and angle; Cosine similarity compares direction only."
            sizes="(max-width: 820px) 100vw, 760px"
          />
          <figcaption className="micro">
            At an acute angle, a longer vector can win on raw dot product even
            when another vector points closer to the query.
          </figcaption>
        </figure>
      </section>

      <section id="distance-norm">
        <div className="eyebrow">03 · Distance and unit length</div>
        <h2>Euclidean distance and unit-length normalization.</h2>
        <p>
          <strong>Euclidean distance</strong> measures the straight-line gap
          between the tips of two arrows. Unlike dot product and cosine
          similarity, a <em>smaller</em> distance means closer:
        </p>
        <div className={styles.formulaBlock}>
          d(a, b) = √((a₁ − b₁)² + (a₂ − b₂)²)
        </div>

        <div className={styles.exampleBox}>
          <div className={styles.exampleLabel}>
            Distance vs. direction in our running example
          </div>
          <p>
            From <span className={styles.mono}>q = (3, 4)</span> to{" "}
            <span className={styles.mono}>a = (6, 8)</span>, the gap is{" "}
            <span className={styles.mono}>√((6 − 3)² + (8 − 4)²) = 5.00</span>.
            From <span className={styles.mono}>q</span> to{" "}
            <span className={styles.mono}>b = (4, 3)</span>, the gap is{" "}
            <span className={styles.mono}>
              √((4 − 3)² + (3 − 4)²) = √2 ≈ 1.41
            </span>
            .
          </p>
          <p>
            By Euclidean distance, <span className={styles.mono}>b</span> is
            much closer to <span className={styles.mono}>q</span> than{" "}
            <span className={styles.mono}>a</span> is, even though{" "}
            <span className={styles.mono}>a</span> points in the exact same
            direction (<span className={styles.mono}>cos = 1.00</span>).
          </p>
        </div>

        <p>
          <strong>Normalization</strong> removes length differences by dividing
          each non-zero vector by its own length:{" "}
          <span className={styles.mono}>v̂ = v / ‖v‖</span>. The result is a{" "}
          <strong>unit vector</strong> with length{" "}
          <span className={styles.mono}>1</span> sitting on the unit circle.
        </p>
        <p>
          For any two unit vectors <span className={styles.mono}>q̂</span> and{" "}
          <span className={styles.mono}>x̂</span>, dot product equals cosine
          similarity (<span className={styles.mono}>q̂ · x̂ = cos θ</span>), and
          Euclidean distance depends only on cosine similarity:
        </p>
        <div className={styles.formulaBlock}>d(q̂, x̂) = √(2 − 2 cos θ)</div>
        <p>
          Because <span className={styles.mono}>√(2 − 2 cos θ)</span> strictly
          decreases as <span className={styles.mono}>cos θ</span> rises,
          normalizing all non-zero vectors to unit length guarantees that
          descending dot product, descending cosine similarity, and ascending
          Euclidean distance produce the exact same ranking (including ties). In
          fact, giving all candidates any shared positive length yields the same
          ranking against a fixed non-zero query; unit length{" "}
          <span className={styles.mono}>1</span> is the standard choice.
        </p>

        <p className="micro">
          Comparing each candidate against reference{" "}
          <span className={styles.mono}>q = (3, 4)</span>.{" "}
          <strong>Unit d</strong> is the Euclidean distance after normalizing
          both <span className={styles.mono}>q</span> and the candidate to
          length <span className={styles.mono}>1</span>.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className="visually-hidden">
              Comparison of candidate vectors against reference vector q = (3,
              4) across dot product, cosine similarity, Euclidean distance, and
              unit-normalized distance
            </caption>
            <thead>
              <tr>
                <th scope="col">Vector</th>
                <th scope="col">Dot</th>
                <th scope="col">Cosine</th>
                <th scope="col">Dist</th>
                <th scope="col">Unit d</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={styles.mono}>a (6, 8)</td>
                <td className={styles.mono}>50</td>
                <td className={styles.mono}>1.00</td>
                <td className={styles.mono}>5.00</td>
                <td className={styles.mono}>0.00</td>
              </tr>
              <tr>
                <td className={styles.mono}>b (4, 3)</td>
                <td className={styles.mono}>24</td>
                <td className={styles.mono}>0.96</td>
                <td className={styles.mono}>1.41</td>
                <td className={styles.mono}>0.28</td>
              </tr>
              <tr>
                <td className={styles.mono}>e (10, 0)</td>
                <td className={styles.mono}>30</td>
                <td className={styles.mono}>0.60</td>
                <td className={styles.mono}>8.06</td>
                <td className={styles.mono}>0.89</td>
              </tr>
              <tr>
                <td className={styles.mono}>c (4, −3)</td>
                <td className={styles.mono}>0</td>
                <td className={styles.mono}>0.00</td>
                <td className={styles.mono}>7.07</td>
                <td className={styles.mono}>1.41</td>
              </tr>
              <tr>
                <td className={styles.mono}>d (−3, −4)</td>
                <td className={styles.mono}>−25</td>
                <td className={styles.mono}>−1.00</td>
                <td className={styles.mono}>10.00</td>
                <td className={styles.mono}>2.00</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          As an everyday picture, imagine turning two GPS hikes—300 m east, 400
          m north and 600 m east, 800 m north—into 1-meter compass pointers.
          Removing trip length makes both pointers land on the exact same
          heading.
        </p>

        <figure className={styles.figure}>
          <Image
            src={distanceNormImg}
            alt="Infographic: Distance and normalization. Scaling to length 1 aligns all three measures. Left card Before normalization shows q (3, 4) closer to b (4, 3) at distance 1.41 than to a (6, 8) at 5.00. Rightward arrow Normalize all three leads to right card On the unit circle where q, a (0.60, 0.80) coincide at distance 0.00 and b (0.80, 0.60) is at distance 0.28. Analogy: Like turning hike arrows into 1-meter compass pointers. Key takeaways: Euclidean distance depends on vector length; Unit vectors make all three rankings match."
            sizes="(max-width: 820px) 100vw, 760px"
          />
          <figcaption className="micro">
            Normalizing all three vectors onto the unit circle turns q and a
            into the same point, reversing the raw distance order.
          </figcaption>
        </figure>

        <dl className={styles.qaList}>
          <div className={styles.qaItem}>
            <dt>Quick question: Does cosine similarity 0 mean opposite?</dt>
            <dd>
              No. Cosine <span className={styles.mono}>0</span> means the
              vectors are perpendicular (90°). Opposite directions (180°) give{" "}
              <span className={styles.mono}>−1</span>.
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>
              Quick question: Why is cosine similarity undefined for (0, 0)?
            </dt>
            <dd>
              Its length is <span className={styles.mono}>0</span>, so dividing
              by length would divide by zero, and{" "}
              <span className={styles.mono}>(0, 0)</span> has no direction.
            </dd>
          </div>
          <div className={styles.qaItem}>
            <dt>
              Quick question: When do all three measures guarantee the same
              ranking?
            </dt>
            <dd>
              Whenever all non-zero candidates share the same positive length
              against a fixed non-zero reference vector—most commonly when
              normalized to unit length <span className={styles.mono}>1</span>.
            </dd>
          </div>
        </dl>
      </section>

      <section id="lab">
        <div className="eyebrow">04 · Interactive lab</div>
        <h2>Explore vectors and similarity.</h2>
        <p>
          Compare fixed reference vector{" "}
          <span className={styles.mono}>q = (3, 4)</span> against any vector{" "}
          <span className={styles.mono}>v</span>. Try these four steps in order:
        </p>
        <ol className={styles.tryList}>
          <li>
            Start on preset <strong>a (6, 8)</strong>: notice cosine similarity
            is <span className={styles.mono}>1.00</span> (same direction), yet
            Euclidean distance is <span className={styles.mono}>5.00</span>.
          </li>
          <li>
            Click <strong>b (4, 3)</strong>, then <strong>e (10, 0)</strong>:
            watch dot product jump from <span className={styles.mono}>24</span>{" "}
            to <span className={styles.mono}>30</span> while cosine drops from{" "}
            <span className={styles.mono}>0.96</span> to{" "}
            <span className={styles.mono}>0.60</span>.
          </li>
          <li>
            Click <strong>c (4, −3)</strong> and <strong>d (−3, −4)</strong> to
            see perpendicular (<span className={styles.mono}>0.00</span>) and
            opposite (<span className={styles.mono}>−1.00</span>), or slide both
            sliders to <span className={styles.mono}>(0, 0)</span> to see the
            zero vector edge case.
          </li>
          <li>
            Toggle <strong>Normalize to unit length</strong> and switch across{" "}
            <strong>a</strong>, <strong>b</strong>, and <strong>e</strong>: dot
            product now equals cosine similarity, and <strong>a</strong> moves
            to distance <span className={styles.mono}>0.00</span>.
          </li>
        </ol>
        <VectorSimilarityLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="With reference vector q = (3, 4) (length 5), candidate X = (4, 3) has length 5, dot product 24, and cosine similarity 0.96. Candidate Y = (10, 0) has length 10, dot product 30, and cosine similarity 0.60. Suppose we halve Y to Y' = (5, 0) (length 5). How do the dot-product and cosine-similarity rankings of X and Y' compare to X and Y?"
        options={[
          "Both rankings flip: Y' now loses on dot product and wins on cosine similarity.",
          "Both rankings stay the same: Y' still wins on dot product and X still wins on cosine similarity.",
          "Only the dot-product ranking flips (X now beats Y'), while the cosine-similarity ranking stays the same.",
          "Only the cosine-similarity ranking flips (Y' now beats X), while the dot-product ranking stays the same.",
        ]}
        correct={2}
        explanation="Halving Y to Y' = (5, 0) cuts its dot product with q in half from 30 to 15, so X (24) now beats Y' (15) on dot product. Because positive scaling does not change direction, cos(q, Y') = 15 / (5 × 5) = 0.60 stays unchanged, so X (0.96) still beats Y' (0.60) on cosine similarity."
        wrongFeedback={[
          "Halving Y is positive scaling, which keeps Y' pointing in the exact same direction. Its cosine similarity stays 0.60 (still below X's 0.96), so the cosine ranking does not flip.",
          "Because dot product scales with vector length, halving Y from (10, 0) to (5, 0) cuts q · Y' from 30 down to 15—below q · X = 24. So the dot-product ranking does flip.",
          "",
          "Positive scaling changes vector length, not direction. That changes the dot product (30 down to 15, flipping the dot-product winner to X) while leaving cosine similarity fixed at 0.60.",
        ]}
      />

      <section id="takeaway">
        <div className="eyebrow">05 · Summary</div>
        <h2>Take this with you.</h2>
        <div className={styles.takeawayCard}>
          <ul className={styles.takeawayList}>
            <li>
              <strong>Direction and length are separate:</strong> a vector is an
              ordered list of numbers drawn as an arrow from{" "}
              <span className={styles.mono}>(0, 0)</span>; positive scaling
              changes its length without changing its direction.
            </li>
            <li>
              <strong>Metrics can disagree on raw vectors:</strong> cosine
              similarity compares direction only, Euclidean distance measures
              the gap between arrow tips, and dot product combines direction
              with both lengths.
            </li>
            <li>
              <strong>Unit normalization aligns the rankings:</strong> scaling
              non-zero vectors to length <span className={styles.mono}>1</span>{" "}
              makes dot product equal cosine similarity and guarantees that all
              three measures rank candidates in the exact same order.
            </li>
          </ul>
          <p className={styles.pairLink}>
            Ready to see how AI systems apply these ideas to real items? Pair
            this lesson with{" "}
            <Link className="text-link" href="/learn/genai-basics/c6-06">
              Embeddings: representing similarity →
            </Link>
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
