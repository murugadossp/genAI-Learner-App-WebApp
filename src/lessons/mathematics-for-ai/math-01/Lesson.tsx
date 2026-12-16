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
          <div className={styles.exampleLabel}>
            Running example · Reader-taste map
          </div>
          <p className={styles.exampleSetup}>
            Imagine a movie app that scores every reader on two genres:{" "}
            <strong>first number = Sci-Fi</strong>,{" "}
            <strong>second number = Comedy</strong>, each from{" "}
            <span className={styles.mono}>−10</span> (strongly dislikes) through{" "}
            <span className={styles.mono}>0</span> (neutral) to{" "}
            <span className={styles.mono}>+10</span> (loves). On this map,{" "}
            <strong>direction = taste mix</strong> and{" "}
            <strong>length = how strong your opinions are</strong>.
          </p>

          <figure className={styles.tasteMapWrap}>
            <svg
              className={styles.tasteMapSvg}
              viewBox="0 0 640 420"
              role="img"
              aria-label="2D reader-taste map with Sci-Fi from minus 10 to plus 10 on the horizontal axis and Comedy from minus 10 to plus 10 on the vertical axis. Origin (0, 0) is Neutral. Arrow q at (+3, +4) is a mild fan with length 5; arrow a at (+6, +8) points along the exact same line as a superfan with length 10; dashed arrow minus q at (-3, -4) points in the exact opposite direction for opposite taste."
            >
              <defs>
                <marker
                  id="taste-arrow-accent"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--accent)" />
                </marker>
                <marker
                  id="taste-arrow-v"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path
                    d="M 0 1.5 L 8.5 5 L 0 8.5 z"
                    fill="var(--vec-v, #0f766e)"
                  />
                </marker>
                <marker
                  id="taste-arrow-neg"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--muted)" />
                </marker>
              </defs>

              {/* Outer axis titles (completely outside the plot frame) */}
              <text
                x="320"
                y="20"
                fontSize="12"
                fontWeight="600"
                fill="var(--ink)"
                textAnchor="middle"
              >
                ↑ Comedy (+10 · loves Comedy)
              </text>
              <text
                x="320"
                y="408"
                fontSize="12"
                fontWeight="600"
                fill="var(--muted)"
                textAnchor="middle"
              >
                ↓ Comedy (−10 · dislikes Comedy)
              </text>
              <text
                x="64"
                y="205"
                fontSize="11"
                fontWeight="600"
                fill="var(--muted)"
                textAnchor="end"
              >
                ← −10
              </text>
              <text
                x="64"
                y="221"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="end"
              >
                Sci-Fi
              </text>
              <text
                x="576"
                y="205"
                fontSize="11"
                fontWeight="600"
                fill="var(--ink)"
                textAnchor="start"
              >
                +10 →
              </text>
              <text
                x="576"
                y="221"
                fontSize="11"
                fill="var(--ink)"
                textAnchor="start"
              >
                Sci-Fi
              </text>

              {/* Plot frame: x 76..564, y 36..384, center (320, 210), scale 22px/x, 16px/y */}
              <rect
                x="76"
                y="36"
                width="488"
                height="348"
                rx="12"
                fill="var(--bg)"
                stroke="var(--line)"
              />

              {/* Subtle ±5 reference gridlines */}
              <line
                x1="210"
                y1="50"
                x2="210"
                y2="370"
                stroke="var(--line)"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <line
                x1="430"
                y1="50"
                x2="430"
                y2="370"
                stroke="var(--line)"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <line
                x1="92"
                y1="130"
                x2="548"
                y2="130"
                stroke="var(--line)"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />
              <line
                x1="92"
                y1="290"
                x2="548"
                y2="290"
                stroke="var(--line)"
                strokeOpacity="0.55"
                strokeDasharray="3 4"
              />

              {/* Main Axes */}
              <line
                x1="92"
                y1="210"
                x2="548"
                y2="210"
                stroke="var(--line)"
                strokeWidth="1.75"
              />
              <line
                x1="320"
                y1="50"
                x2="320"
                y2="370"
                stroke="var(--line)"
                strokeWidth="1.75"
              />

              {/* Tick marks & values for ±5 */}
              <text
                x="210"
                y="226"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="var(--muted)"
                textAnchor="middle"
              >
                −5
              </text>
              <text
                x="430"
                y="226"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="var(--muted)"
                textAnchor="middle"
              >
                +5
              </text>
              <text
                x="312"
                y="134"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="var(--muted)"
                textAnchor="end"
              >
                +5
              </text>
              <text
                x="312"
                y="294"
                fontSize="10"
                fontFamily="ui-monospace, monospace"
                fill="var(--muted)"
                textAnchor="end"
              >
                −5
              </text>

              {/* 4 Corner Quadrant Labels (well clear of axes & arrows) */}
              <text
                x="92"
                y="58"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="start"
              >
                Likes Comedy (+)
              </text>
              <text
                x="92"
                y="72"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="start"
              >
                Dislikes Sci-Fi (−)
              </text>

              <text
                x="548"
                y="58"
                fontSize="11"
                fontWeight="600"
                fill="var(--muted)"
                textAnchor="end"
              >
                Likes both (+, +)
              </text>

              <text
                x="92"
                y="366"
                fontSize="11"
                fontWeight="600"
                fill="var(--muted)"
                textAnchor="start"
              >
                Dislikes both (−, −)
              </text>

              <text
                x="548"
                y="352"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="end"
              >
                Likes Sci-Fi (+)
              </text>
              <text
                x="548"
                y="366"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="end"
              >
                Dislikes Comedy (−)
              </text>

              {/* Opposite vector -q = (-3, -4) -> tip (254, 274) */}
              <line
                x1="320"
                y1="210"
                x2="254"
                y2="274"
                stroke="var(--muted)"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                markerEnd="url(#taste-arrow-neg)"
              />
              <text
                x="244"
                y="274"
                fontSize="12"
                fontWeight="700"
                fontFamily="ui-monospace, monospace"
                fill="var(--muted)"
                textAnchor="end"
              >
                −q = (−3, −4)
              </text>
              <text
                x="244"
                y="290"
                fontSize="11"
                fill="var(--muted)"
                textAnchor="end"
              >
                Opposite taste
              </text>

              {/* Longer vector a = (+6, +8) -> tip (452, 82) */}
              <line
                x1="320"
                y1="210"
                x2="452"
                y2="82"
                stroke="var(--vec-v, #0f766e)"
                strokeWidth="3"
                markerEnd="url(#taste-arrow-v)"
              />
              <text
                x="460"
                y="94"
                fontSize="12"
                fontWeight="700"
                fontFamily="ui-monospace, monospace"
                fill="var(--vec-v, #0f766e)"
              >
                a = (+6, +8)
              </text>
              <text x="460" y="110" fontSize="11" fill="var(--muted)">
                Superfan · len 10
              </text>

              {/* Reference vector q = (+3, +4) -> tip (386, 146) */}
              <line
                x1="320"
                y1="210"
                x2="386"
                y2="146"
                stroke="var(--accent)"
                strokeWidth="4"
                markerEnd="url(#taste-arrow-accent)"
              />
              <text
                x="398"
                y="156"
                fontSize="12"
                fontWeight="700"
                fontFamily="ui-monospace, monospace"
                fill="var(--accent)"
              >
                q = (+3, +4)
              </text>
              <text x="398" y="172" fontSize="11" fill="var(--muted)">
                Mild fan · len 5
              </text>

              {/* Neutral origin (0, 0) */}
              <circle cx="320" cy="210" r="4.5" fill="var(--ink)" />
              <text
                x="308"
                y="198"
                fontSize="11"
                fontWeight="600"
                fill="var(--ink)"
                textAnchor="end"
              >
                Neutral (0, 0)
              </text>
            </svg>
            <figcaption className="micro">
              <strong>Same line = same taste mix:</strong> both{" "}
              <span className={styles.mono}>q</span> and{" "}
              <span className={styles.mono}>a</span> prefer Comedy slightly over
              Sci-Fi in the exact same 4:3 ratio;{" "}
              <span className={styles.mono}>a</span> is simply twice as
              enthusiastic.
            </figcaption>
          </figure>

          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Read the two numbers as genre ratings
                </div>
                <div className={styles.stepEq}>
                  (Sci-Fi, Comedy) → −10 dislikes · 0 neutral · +10 loves
                </div>
                <p className={styles.stepNote}>
                  Moving right means more Sci-Fi love; moving up means more
                  Comedy love. The center{" "}
                  <span className={styles.mono}>(0, 0)</span> means neutral on
                  both.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Plot reader <span className={styles.mono}>q = (+3, +4)</span>{" "}
                  and measure their overall intensity (length)
                </div>
                <div className={styles.stepEq}>‖q‖ = √(3² + 4²) = √25 = 5</div>
                <p className={styles.stepNote}>
                  Step <span className={styles.mono}>3</span> right (mildly
                  likes Sci-Fi) and <span className={styles.mono}>4</span> up
                  (mildly likes Comedy). Length{" "}
                  <span className={styles.mono}>5</span> summarizes their
                  overall enthusiasm.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                3
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Double both scores to get superfan{" "}
                  <span className={styles.mono}>a = 2 × q = (+6, +8)</span>
                </div>
                <div className={styles.stepEq}>
                  ‖a‖ = √(6² + 8²) = √100 = 10
                </div>
                <p className={styles.stepNote}>
                  Enthusiasm doubles (length{" "}
                  <span className={styles.mono}>5</span> →{" "}
                  <span className={styles.mono}>10</span>), yet the arrow lies
                  on the exact same line—meaning the exact same taste mix.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                4
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Flip signs to get opposite taste{" "}
                  <span className={styles.mono}>−q = (−3, −4)</span>
                </div>
                <div className={styles.stepEq}>
                  −1 × (3, 4) = (−3, −4) · length still 5
                </div>
                <p className={styles.stepNote}>
                  Same intensity, but now dislikes Sci-Fi (
                  <span className={styles.mono}>−3</span>) and dislikes Comedy (
                  <span className={styles.mono}>−4</span>)—pointing the exact
                  opposite way.
                </p>
              </div>
            </li>
          </ol>
          <div className={styles.ruleGrid}>
            <div className={styles.ruleChip}>
              <strong>Positive scaling (2 × q)</strong>
              Stronger or weaker enthusiasm, same taste mix.
            </div>
            <div className={styles.ruleChip}>
              <strong>Negative scaling (−1 × q)</strong>
              Flips to <span className={styles.mono}>(−3, −4)</span>: dislikes
              the exact genres <span className={styles.mono}>q</span> likes.
            </div>
            <div className={styles.ruleChip}>
              <strong>Scaling by 0</strong>
              Gives <span className={styles.mono}>(0, 0)</span>: neutral on both
              genres, so no direction.
            </div>
          </div>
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
          <strong>dot product</strong> is easy to compute—multiply matching
          coordinates (first with first, second with second) and add them into a
          single number:
        </p>
        <div className={styles.formulaBlock}>a · b = a₁b₁ + a₂b₂</div>
        <p>
          What does that number actually capture? Geometrically, for any two
          non-zero vectors, that exact same sum always equals{" "}
          <strong>(length of a) × (length of b) × (direction match)</strong>:
        </p>
        <div className={styles.formulaBlock}>a · b = ‖a‖ × ‖b‖ × cos(θ)</div>
        <p>
          Here <span className={styles.mono}>θ</span> is the angle between the
          two arrows, and <span className={styles.mono}>cos(θ)</span> is simply
          a <strong>direction-match score</strong> based on that angle:{" "}
          <span className={styles.mono}>+1</span> when both arrows point the
          exact same way (0°), <span className={styles.mono}>0</span> when they
          are perpendicular (90°), and <span className={styles.mono}>−1</span>{" "}
          when they point in opposite directions (180°). Because lengths are
          always positive, the sign of the dot product gives a quick directional
          check:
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
          <p className={styles.exampleSetup}>
            Compare reference <span className={styles.mono}>q = (3, 4)</span>{" "}
            (length <span className={styles.mono}>5</span>) against candidates{" "}
            <span className={styles.mono}>b = (4, 3)</span> (length{" "}
            <span className={styles.mono}>5</span>) and{" "}
            <span className={styles.mono}>e = (10, 0)</span> (length{" "}
            <span className={styles.mono}>10</span>).
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Multiply matching coordinates and sum for{" "}
                  <span className={styles.mono}>q</span> and{" "}
                  <span className={styles.mono}>b</span>
                </div>
                <div className={styles.stepEq}>
                  q · b = (3 × 4) + (4 × 3) = 12 + 12 = 24
                </div>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Multiply matching coordinates and sum for{" "}
                  <span className={styles.mono}>q</span> and{" "}
                  <span className={styles.mono}>e</span>
                </div>
                <div className={styles.stepEq}>
                  q · e = (3 × 10) + (4 × 0) = 30 + 0 = 30
                </div>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            On raw dot product, <span className={styles.mono}>e</span> (
            <span className={styles.mono}>30</span>) outscores{" "}
            <span className={styles.mono}>b</span> (
            <span className={styles.mono}>24</span>).
          </p>
        </div>

        <p>
          Does <span className={styles.mono}>e</span> really point closer to{" "}
          <span className={styles.mono}>q</span> than{" "}
          <span className={styles.mono}>b</span> does? Because{" "}
          <span className={styles.mono}>a · b</span> already equals{" "}
          <span className={styles.mono}>‖a‖ × ‖b‖ × cos(θ)</span>, dividing both
          sides by <span className={styles.mono}>‖a‖ × ‖b‖</span> cancels out
          the lengths and leaves only the direction-match score—called{" "}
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
          <p className={styles.exampleSetup}>
            Divide each raw dot product by the product of both vector lengths to
            compare direction alone.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute cosine similarity for{" "}
                  <span className={styles.mono}>q</span> and{" "}
                  <span className={styles.mono}>b</span>
                </div>
                <div className={styles.stepEq}>
                  cos(q, b) = 24 / (5 × 5) = 24 / 25 = 0.96
                </div>
                <p className={styles.stepNote}>
                  Angle ≈ 16.3° — points very close to{" "}
                  <span className={styles.mono}>q</span>&apos;s direction.
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Compute cosine similarity for{" "}
                  <span className={styles.mono}>q</span> and{" "}
                  <span className={styles.mono}>e</span>
                </div>
                <div className={styles.stepEq}>
                  cos(q, e) = 30 / (5 × 10) = 30 / 50 = 0.60
                </div>
                <p className={styles.stepNote}>
                  Angle ≈ 53.1° — points much farther away from{" "}
                  <span className={styles.mono}>q</span>.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            <span className={styles.mono}>b</span> (
            <span className={styles.mono}>0.96</span>) beats{" "}
            <span className={styles.mono}>e</span> (
            <span className={styles.mono}>0.60</span>) on direction. Candidate{" "}
            <span className={styles.mono}>e</span> won on raw dot product only
            because its length (<span className={styles.mono}>10</span>) is
            twice <span className={styles.mono}>b</span>&apos;s length (
            <span className={styles.mono}>5</span>) at an acute angle.
          </p>
        </div>

        <p>
          Think of comparing two articles—or two playlists—of different lengths.
          A short note with 3 tech and 4 sports terms and a longer article with
          6 tech and 8 sports terms have the exact same topic mix (
          <span className={styles.mono}>cos = 1.00</span>), even though the
          longer article is twice as long. Cosine similarity ignores total
          volume and asks only whether the proportions match.
        </p>

        <div className={styles.roadmap}>
          <div className={styles.roadmapTitle}>
            Where cosine similarity is used in AI
          </div>
          <ul className={styles.roadmapList}>
            <li>
              <strong>Semantic search &amp; RAG:</strong> matching a short
              6-word question to a long document paragraph that answers it,
              without penalizing the paragraph for being longer.
            </li>
            <li>
              <strong>Recommendations:</strong> matching a casual reader&apos;s
              taste profile to a heavy reader&apos;s profile when both share the
              same mix of interests at different volumes.
            </li>
            <li>
              <strong>Duplicate &amp; topic clustering:</strong> grouping a
              brief headline and a full-length article covering the same story
              into one topic cluster.
            </li>
          </ul>
        </div>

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
          <p className={styles.exampleSetup}>
            Measure the straight-line tip-to-tip gap from reference{" "}
            <span className={styles.mono}>q = (3, 4)</span> to{" "}
            <span className={styles.mono}>a = (6, 8)</span> and{" "}
            <span className={styles.mono}>b = (4, 3)</span>.
          </p>
          <ol className={styles.stepList}>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                1
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Distance from <span className={styles.mono}>q = (3, 4)</span>{" "}
                  to <span className={styles.mono}>a = (6, 8)</span>
                </div>
                <div className={styles.stepEq}>
                  d(q, a) = √((6 − 3)² + (8 − 4)²) = √(9 + 16) = 5.00
                </div>
                <p className={styles.stepNote}>
                  Large gap despite matching{" "}
                  <span className={styles.mono}>q</span>
                  &apos;s exact direction (
                  <span className={styles.mono}>cos = 1.00</span>).
                </p>
              </div>
            </li>
            <li className={styles.stepItem}>
              <span className={styles.stepNum} aria-hidden="true">
                2
              </span>
              <div className={styles.stepBody}>
                <div className={styles.stepTitle}>
                  Distance from <span className={styles.mono}>q = (3, 4)</span>{" "}
                  to <span className={styles.mono}>b = (4, 3)</span>
                </div>
                <div className={styles.stepEq}>
                  d(q, b) = √((4 − 3)² + (3 − 4)²) = √(1 + 1) = √2 ≈ 1.41
                </div>
                <p className={styles.stepNote}>
                  Much smaller gap because{" "}
                  <span className={styles.mono}>b</span> shares{" "}
                  <span className={styles.mono}>q</span>&apos;s length.
                </p>
              </div>
            </li>
          </ol>
          <p className={styles.exampleTakeaway}>
            By Euclidean distance, <span className={styles.mono}>b</span> (
            <span className={styles.mono}>1.41</span>) is much closer to{" "}
            <span className={styles.mono}>q</span> than{" "}
            <span className={styles.mono}>a</span> (
            <span className={styles.mono}>5.00</span>) is, even though{" "}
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
