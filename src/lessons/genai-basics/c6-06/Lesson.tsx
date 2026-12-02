import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { EmbeddingMapLab } from "./EmbeddingMapLab";
import { EmbeddingPractice } from "./EmbeddingPractice";
import embeddingDistanceImg from "./images/embedding-distance.webp";
import itemToVectorImg from "./images/item-to-vector.webp";
import taskChangesMapImg from "./images/task-changes-map.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="06"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Embeddings: representing similarity"
      lead="An embedding turns an item into a list of numbers so a chosen comparison rule can score similarity. What counts as close depends on the model, task, and comparison rule—not fixed meaning."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Numbers can act like map coordinates.</h2>
        <p>
          In Lesson 6.1, a single neuron took input numbers and returned one
          score. An embedding model instead outputs an ordered list of numbers—a{" "}
          <strong>vector</strong>—whose values work together to represent an
          item.
        </p>
        <p>
          Each number in that list is a <strong>coordinate</strong> locating an
          item along one measurement direction called an <strong>axis</strong>.
          The count of coordinates is the vector’s <strong>dimensions</strong>{" "}
          (so two coordinates give a two-dimensional, or 2D, map).
        </p>
        <p>
          An <strong>embedding</strong> is a vector produced by a model so items
          can be compared by position inside an <strong>embedding space</strong>
          —the map formed by those vectors together. A{" "}
          <strong>comparison rule</strong> then scores{" "}
          <strong>similarity</strong> between two vectors, often by measuring{" "}
          <strong>distance</strong> (a gap on the map) or direction.
        </p>
        <p>
          This lesson uses two hand-drawn 2D toy maps with invented 0–10 scores
          and equal 1-step grid weighting across both axes. Real learned
          embeddings often have hundreds or thousands of dimensions whose
          individual coordinates are hard to interpret.
        </p>
      </section>

      <section id="vectors">
        <h2 tabIndex={-1}>An embedding turns an item into a vector.</h2>
        <div className={styles.analogy}>
          <h3>Like a map pin on a city grid</h3>
          <p>
            Dropping a pin on a map turns a café into two coordinates so you can
            locate it on a grid. The pin summarizes position without describing
            the café’s music or decor, just as an embedding summarizes selected
            patterns as numbers.
          </p>
        </div>
        <p>
          On Map A, a toy scoring rule assigns each café item two invented 0–10
          scores: serving temperature along the horizontal x-axis (from 0 colder
          to 10 hotter) and sweetness along the vertical y-axis (from 0 less
          sweet to 10 sweeter).
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In our running example:</strong> Iced coffee scores 2 on the
            horizontal x-axis (temperature) and 3 on the vertical y-axis
            (sweetness).
          </p>
          <p>
            Read in order—horizontal x first, vertical y second—those two
            coordinates form the vector <strong>(2, 3)</strong>, placing Iced
            coffee at x = 2 and y = 3 on the 2D map.
          </p>
        </div>
        <p>
          Suppose a music streaming app summarizes each track with numbers for
          tempo, loudness, and acoustic feel. Under that hypothetical rule,
          songs with comparable audio vectors sit in the same neighborhood.
        </p>
        <figure className={styles.figure}>
          <Image
            src={itemToVectorImg}
            alt="Infographic: Item to vector. An embedding represents an item as numbers. Flow: Iced coffee to Toy scoring rule to Vector: (2, 3) to Plot on 2D map on a 0 to 10 square grid with axis ticks 0, 5, 10 and a dot at (2, 3). Analogy: Like a map pin turning a place into coordinates. Key takeaways: A vector is an ordered list of numbers; An embedding can have many coordinates."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            A scoring rule turns an item into an ordered vector that plots at (x
            = 2, y = 3) on a 0–10 map.
          </figcaption>
        </figure>
      </section>

      <section id="distance">
        <h2 tabIndex={-1}>Closeness reflects what the model learned.</h2>
        <div className={styles.analogy}>
          <h3>Like seating guests by one rule</h3>
          <p>
            Imagine seating dinner guests solely by how early they wake up.
            Early risers sit at the same table even if they share few other
            traits—the seating chart reflects one chosen rule, not everything
            about each person.
          </p>
        </div>
        <p>
          To score similarity, a model pairs an embedding space with a{" "}
          <strong>comparison rule</strong>. These hand-drawn 2D toy maps use{" "}
          <strong>straight-line distance</strong> across the equal-step grid,
          where a smaller gap scores two points as closer.
        </p>
        <p>
          Many text models instead use <strong>cosine similarity</strong>: draw
          an arrow from (0, 0) to each point and compare how similarly the two
          arrows point in direction. For example, (1, 1) and (9, 9) point in the
          same direction under cosine similarity even though their endpoints sit
          far apart in straight-line distance.
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In our running example (Map A):</strong> Iced coffee sits at
            (2, 3) and Lemonade sits at (2, 7)—0 steps across and 4 steps up, a
            straight-line distance of <strong>4.00</strong>.
          </p>
          <p>
            Hot coffee sits at (9, 2)—7 steps across and 1 step down, a
            straight-line distance of <strong>7.07</strong>. On Map A, Lemonade
            ranks closer to Iced coffee than Hot coffee does.
          </p>
        </div>
        <p>
          A supermarket layout works in a similar way: cold soda and cold juice
          share the refrigerated aisle while coffee beans sit across the store.
          Closeness on the shelf reflects one storage rule, not shared flavor.
        </p>
        <figure className={styles.figure}>
          <Image
            src={embeddingDistanceImg}
            alt="Infographic: Embedding distance. On this map, closer points score as more similar. On a 2D plot, Iced coffee (2, 3) connects by a straight segment labeled 4.00 to Lemonade (2, 7) and by a straight segment labeled 7.07 to Hot coffee (9, 2). Analogy: Like seating guests by one rule, not every trait. Key takeaways: Distance reflects what the map measures; Close points need not share the same meaning."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            On Map A, Lemonade (4.00) sits closer to Iced coffee than Hot coffee
            (7.07) because both cold drinks score near the left edge.
          </figcaption>
        </figure>
      </section>

      <section id="model-task">
        <h2 tabIndex={-1}>
          Different models place the same items differently.
        </h2>
        <div className={styles.analogy}>
          <h3>Like sorting a bookshelf by color vs. topic</h3>
          <p>
            Sorting a shelf by spine color puts a cookbook beside a physics
            book; sorting by topic groups the cookbooks together. The books stay
            the same, while the sorting rule changes which items sit next to
            each other.
          </p>
        </div>
        <p>
          The <strong>nearest neighbor</strong> of an item is the closest other
          item under the chosen comparison rule. Now compare Map A with Map B, a
          second hand-drawn map with invented 0–10 scores for a made-up menu
          category (from 0 drink-like to 10 dessert-like) and caffeine level
          (from 0 lower to 10 higher).
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In this example (Map B):</strong> Iced coffee moves to (2,
            9), putting Hot coffee at (2, 8) just <strong>1.00</strong> unit
            away and pushing Lemonade at (2, 1) out to <strong>8.00</strong>.
          </p>
          <p>
            Map B also places Ice cream (9, 1) and Apple pie (8, 1) at a
            distance of <strong>1.00</strong> because both score as low-caffeine
            desserts.
          </p>
        </div>
        <p>
          Word embeddings show a parallel effect: in models trained on
          surrounding text, &ldquo;hot&rdquo; and &ldquo;cold&rdquo; can land
          near each other because they can occur in similar surrounding
          contexts. A model trained for another task—such as separating
          opposites—can place them farther apart.
        </p>
        <p>
          Raw distances also cannot be compared across separate models.
          Multiplying every coordinate on a map by 5 multiplies every
          straight-line distance by 5 without changing any ranking, and
          independently trained spaces can differ in coordinate scales,
          comparison rules, and what their axes capture.
        </p>
        <figure className={styles.figure}>
          <Image
            src={taskChangesMapImg}
            alt="Infographic: Two maps, different nearest neighbor. In these maps, changing the map changes the nearest item. Nearest other item to Iced coffee: Map A: Temp & sweet links Iced coffee (2, 3) by 4.00 to Lemonade (2, 7); Map B: Menu & caffeine links Iced coffee (2, 9) by 1.00 to Hot coffee (2, 8). Analogy: Like sorting the same books by color or by topic. Key takeaways: Usefulness depends on the model and task; Embedding distance is not fixed meaning."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Switching from temperature and sweetness (Map A) to menu category
            and caffeine (Map B) flips which item sits closest to Iced coffee.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Move a point on a simplified map.</h2>
        <p>
          Test how changing the map or moving the pin shifts the nearest
          neighbors. Notice the difference between snapping to an existing item
          and exploring a free point on the grid.
        </p>
        <ol className={styles.steps}>
          <li>
            Start on Map A snapped to Iced coffee (excluded from its own
            neighbor list); note that Lemonade (4.00) is the nearest other item
            while Hot coffee is 7.07 away.
          </li>
          <li>
            Switch to Map B while staying snapped to Iced coffee; watch Hot
            coffee jump to #1 (1.00) and Lemonade drop to 8.00.
          </li>
          <li>
            Switch back to Map A and drag the pin (or use the arrow buttons) to
            explore freely—moving the pin clears the snap and ranks all 6 items.
          </li>
          <li>
            Click &ldquo;Free pin (2, 5)&rdquo; on Map A to see an exact 2.00
            tie between Iced coffee and Lemonade, then press Reset.
          </li>
        </ol>
        <EmbeddingMapLab />
      </section>

      <section id="practice">
        <h2 tabIndex={-1}>Does closeness prove the same meaning?</h2>
        <p>
          Choose an interpretation for each scenario below to check what
          embedding distance can—and cannot—tell you.
        </p>
        <EmbeddingPractice />
      </section>

      <section id="limits">
        <h2 tabIndex={-1}>Why embedding distance is not meaning.</h2>
        <p>
          Treating embedding distance as fixed dictionary meaning leads to
          surprising mistakes. Even in well-trained models, closeness stays tied
          to how the space was built:
        </p>
        <ul className={styles.limitsList}>
          <li>
            <strong>Training data and task shape the space:</strong> two models
            built for different goals can rank neighbors in opposite ways.
          </li>
          <li>
            <strong>Co-occurring opposites can sit close:</strong> words such as
            &ldquo;hot&rdquo; and &ldquo;cold&rdquo; often fit the same sentence
            slots, so context-trained models can place them nearby.
          </li>
          <li>
            <strong>Raw distances do not cross models:</strong> a 0.8 gap in one
            model and a 4.2 gap in another cannot be compared directly, even if
            two models share a formula name, because independently trained
            spaces can differ in scale and axes.
          </li>
          <li>
            <strong>Fine distinctions such as negation can be missed:</strong>{" "}
            in some embedding models, phrases with opposite meanings such as
            &ldquo;not safe&rdquo; and &ldquo;safe&rdquo; can still score close
            together (see Chiang et al., 2023).
          </li>
        </ul>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>
                Does a small distance prove two items mean the same thing?
              </dt>
              <dd>
                No. It shows how the model placed them under its training data,
                task, and comparison rule; even opposites can sit close
                together.
              </dd>
            </div>
            <div>
              <dt>
                Can you compare raw distances from two different embedding
                models?
              </dt>
              <dd>
                No. Even when two models share a formula name, independently
                trained spaces can differ in coordinate scales, comparison
                rules, and training goals, so raw scores alone do not show which
                model judges a pair closer.
              </dd>
            </div>
            <div>
              <dt>
                Why do real embeddings use many coordinates instead of two?
              </dt>
              <dd>
                In these hand-drawn café maps, two axes track only two simple
                traits, whereas larger vectors let a model encode many
                overlapping patterns at once—even though individual coordinates
                are hard to name.
              </dd>
            </div>
          </dl>
        </div>
        <p className="micro">
          Background reading: Jurafsky &amp; Martin,{" "}
          <em>Speech and Language Processing</em>, Chapter 5,{" "}
          <a
            href="https://web.stanford.edu/~jurafsky/slp3/5"
            target="_blank"
            rel="noreferrer"
          >
            <em>Embeddings</em>
          </a>
          ; Nguyen et al. (2016) on{" "}
          <a
            href="https://aclanthology.org/P16-2074/"
            target="_blank"
            rel="noreferrer"
          >
            antonym-synonym distinction in word embeddings
          </a>
          ; and Chiang et al. (2023) on{" "}
          <a
            href="https://aclanthology.org/2023.repl4nlp-1.24/"
            target="_blank"
            rel="noreferrer"
          >
            negation in sentence embeddings
          </a>
          . Explore further with the{" "}
          <a
            href="https://projector.tensorflow.org/"
            target="_blank"
            rel="noreferrer"
          >
            TensorFlow Embedding Projector
          </a>
          .
        </p>
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="An online store uses an embedding model trained on customer search data. In that model's embedding space, 'hiking boots' sits closer to 'waterproof socks' than to 'dress shoes'. Based on how embeddings work, which statement is most accurate?"
        options={[
          "That ranking shows only how this search-trained model scored these items—for example, it could reflect customers searching for boots and socks together—while a model trained for a different task might place them differently.",
          "The closeness proves that hiking boots and waterproof socks have the same dictionary meaning.",
          "Every embedding model places 'hiking boots' closer to 'waterproof socks' than to 'dress shoes' because similarity is a fixed property of the objects.",
          "The embedding must be broken, because items in different product categories cannot sit close together.",
        ]}
        correct={0}
        wrongFeedback={[
          "",
          "Closeness in a search-trained space reflects how this model scored the items, not identical dictionary definitions.",
          "Different models trained on different tasks or data—such as footwear category labels—might place 'hiking boots' closer to 'dress shoes'.",
          "Placing items from different product categories nearby can happen when they share search patterns, rather than proving the model is broken.",
        ]}
        explanation="The observed closeness establishes only how this search-trained model ranked the items in its space. Co-searching is one possible reason, and another model or task might place 'hiking boots' closer to 'dress shoes'."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            <strong>Closeness is a learned view, not fixed meaning.</strong> An
            embedding turns an item into a vector of numbers so a chosen
            comparison rule can score similarity. Which items sit closest
            depends on the data, task, and comparison rule—not on fixed
            dictionary meaning.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-6">
          Chapter 6 contents →
        </Link>
      </section>
    </LessonFrame>
  );
}
