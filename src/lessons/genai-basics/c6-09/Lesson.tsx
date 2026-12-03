import Image from "next/image";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { AttentionLab } from "./AttentionLab";
import contextAmbiguityImg from "./images/context-ambiguity.webp";
import selfAttentionBlendImg from "./images/self-attention-blend.webp";
import transformerStackImg from "./images/transformer-stack.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="09"
      chapter={{
        label: "Neural Networks and Deep Learning",
        href: "/course/chapter-6",
      }}
      title="Attention and transformers"
      lead="Before a language model predicts the next token, each word borrows context from earlier words in the sequence. Explore how self-attention weighs relevant tokens and how stacked transformer layers refine those clues."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>Words borrow meaning from their neighbors.</h2>
        <p>
          In Lesson 6.6, you saw that embeddings turn tokens into lists of
          numbers called vectors. Yet in real sentences, the same word shifts
          meaning depending on the <strong>sequence</strong> — the ordered list
          of tokens processed together.
        </p>
        <p>
          To keep our example easy to read, each short word below stands in for
          one token (Lesson 2.1). Only one word changes between Sentence A and
          Sentence B:
        </p>
        <div className={styles.examplePair}>
          <div className={styles.exampleCard}>
            <span className="eyebrow">Sentence A</span>
            <p className={styles.exampleSentence}>
              She walked past the quiet <strong>river</strong> bank
            </p>
          </div>
          <div className={styles.exampleCard}>
            <span className="eyebrow">Sentence B</span>
            <p className={styles.exampleSentence}>
              She walked past the quiet <strong>savings</strong> bank
            </p>
          </div>
        </div>
        <p>
          This lesson introduces eight terms in order:{" "}
          <strong>standalone embedding</strong>, <strong>self-attention</strong>
          , <strong>attention head</strong>, <strong>query</strong>,{" "}
          <strong>key</strong>, <strong>attention weight</strong>,{" "}
          <strong>value</strong>, and <strong>layer</strong> inside a{" "}
          <strong>transformer block</strong>.
        </p>
      </section>

      <section id="context">
        <h2 tabIndex={-1}>
          One embedding is not enough when words shift meaning.
        </h2>
        <p>
          A <strong>standalone embedding</strong> is the starting vector a model
          looks up for a single token before checking its neighbors. At the
          start of both sentences, the token &ldquo;bank&rdquo; receives the
          exact same starting vector.
        </p>
        <p>
          That starting vector cannot tell whether &ldquo;bank&rdquo; refers to
          land beside water or a financial building. If the model wants to
          predict a fitting next token (Lesson 2.2), &ldquo;bank&rdquo; needs
          clues from &ldquo;river&rdquo; or &ldquo;savings.&rdquo;
        </p>
        <p>
          Everyday language works the same way: &ldquo;bat&rdquo; means sports
          equipment next to &ldquo;baseball,&rdquo; or a flying mammal next to
          &ldquo;cave.&rdquo;
        </p>
        <figure className={styles.figure}>
          <Image
            src={contextAmbiguityImg}
            alt="Context splits a word's meaning. Same starting vector pairs with nearby clues. Joint inputs bank plus river point right to Shoreline context, and bank plus savings point right to Money context under the shared tag Same starting vector. Analogy: A map pin makes sense once you read the street sign beside it. Key takeaways: One token starts with one vector; Clues steer its meaning; Context shapes next guesses."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The same starting vector for &ldquo;bank&rdquo; pairs with nearby
            clues (&ldquo;river&rdquo; or &ldquo;savings&rdquo;) to steer its
            context.
          </figcaption>
        </figure>
      </section>

      <section id="self-attention">
        <h2 tabIndex={-1}>
          Self-attention scores relevance and blends context.
        </h2>
        <p>
          Imagine checking index tags on study cards for your question, then
          blending notes from the closest matches.{" "}
          <strong>Self-attention</strong> works similarly inside a model: tokens
          in the same sequence compare themselves and blend information from
          relevant positions.
        </p>
        <p>
          One self-attention component that runs this scoring-and-blending
          calculation for every token in the sequence is called an{" "}
          <strong>attention head</strong>. Inside one head, each token uses
          learned numbers (fixed after training) to turn its current vector into
          three smaller vectors:
        </p>
        <ul>
          <li>
            <strong>Query:</strong> what the focus token is looking for from the
            sequence.
          </li>
          <li>
            <strong>Key:</strong> what kind of clue each token advertises to
            others.
          </li>
          <li>
            <strong>Value:</strong> the actual information vector a token can
            contribute to the blend.
          </li>
        </ul>
        <p>
          Matching the focus token&rsquo;s query against each token&rsquo;s key
          produces <strong>attention weights</strong> — percentages from 0% to
          100% that add up to 100% for each focus token inside that head. Unlike
          the fixed learned weights in Lesson 6.1, attention weights are
          computed fresh for each input sequence.
        </p>
        <p>
          Because text-generating models predict the next token left to right
          (Lesson 2.2), they typically apply a <strong>causal mask</strong>: a
          token may attend only to itself and earlier tokens, while later tokens
          get 0%. (Some understanding-focused models instead let tokens attend
          in both directions across a finished passage.)
        </p>
        <div className={styles.traceBox}>
          <p>
            <strong>
              In Sentence A (one illustrative head for &ldquo;bank&rdquo;):
            </strong>{" "}
            &ldquo;bank&rdquo;&rsquo;s query matches strongly with
            &ldquo;river&rdquo; (<strong>54%</strong>), moderately with
            &ldquo;quiet&rdquo; (<strong>18%</strong>), and lightly across the
            other 5 tokens (<strong>28% subtotal</strong>: 4% + 6% + 8% + 4% +
            6%).
          </p>
          <p>
            Next, the head multiplies each token&rsquo;s <strong>value</strong>{" "}
            vector by its own percentage and adds all seven weighted pieces into
            a context blend for &ldquo;bank.&rdquo;
          </p>
        </div>
        <p>
          Outside text models, a cook reading a recipe card works the same way:
          the main dish you are preparing steers which spice notes you weight
          most heavily when combining flavors.
        </p>
        <figure className={styles.figure}>
          <Image
            src={selfAttentionBlendImg}
            alt="Self-attention: score and blend. Match query to keys, then blend weighted values. Four left-to-right cards: Query: bank into Attention weights (river 54%, quiet 18%, 5 others (subtotal) 28%) into Scale values (54% x river value, 18% x quiet value, Sum 5 individual blends (28%)) into Context blend: bank. Analogy: Match index tags to your question, then blend the best notes. Key takeaways: Weights sum to 100% for each focus token; Each weight scales one value vector; Sum forms the context blend."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Illustrative values for one focus token inside one causal head:
            query-key scores become attention weights summing to 100%, which
            scale each token&rsquo;s value vector into one context blend.
          </figcaption>
        </figure>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Tap a word to see simplified attention weights.</h2>
        <p>
          This explorer uses simplified, hand-crafted causal weights for one
          illustrative attention head. Any word after your selected focus token
          is masked at 0%, so positions 1 through 5 behave identically in both
          sentences until position 6 appears.
        </p>
        <ol className={styles.tryList}>
          <li>
            Start on Sentence A (&ldquo;river bank&rdquo;) with{" "}
            <strong>bank</strong> selected and note the 54% share on{" "}
            <strong>river</strong>.
          </li>
          <li>
            Switch to Sentence B (&ldquo;savings bank&rdquo;) and watch{" "}
            <strong>bank</strong> shift its highest weight onto{" "}
            <strong>savings</strong> (58%).
          </li>
          <li>
            Tap an earlier word such as <strong>walked</strong> or{" "}
            <strong>quiet</strong> in both sentences to see later tokens drop to
            0% (masked).
          </li>
        </ol>
        <AttentionLab />
      </section>

      <section id="not-human">
        <h2 tabIndex={-1}>Why attention is math, not human focus.</h2>
        <p>
          The word &ldquo;attention&rdquo; can tempt us to picture a mind
          consciously reading a sentence and deciding what matters. In reality,
          a transformer&rsquo;s attention weights are numeric blending shares
          computed using learned query and key numbers tuned during training to
          make next-token predictions more accurate.
        </p>
        <p>
          Giving 54% weight to &ldquo;river&rdquo; does not mean the model
          understands water, pictures a real riverbank, or checks whether a
          claim is true. Inside a full model, attention heads sit inside stacked
          processing stages called <strong>layers</strong>, which update every
          token&rsquo;s vector and hand the result forward.
        </p>
        <dl className={styles.quickQuestions}>
          <div className={styles.qaCard}>
            <dt>
              Quick question 1: Does a high attention weight mean the model
              knows the sentence is true?
            </dt>
            <dd>
              No. A high weight means this head scales that token&rsquo;s value
              vector by a larger numeric share in this blend, using learned
              query and key numbers tuned for prediction rather than
              fact-checking.
            </dd>
          </div>
          <div className={styles.qaCard}>
            <dt>
              Quick question 2: Can a model track grammar and meaning clues at
              the same time?
            </dt>
            <dd>
              Yes. Inside a single layer, transformers typically run several
              attention heads side by side (
              <strong>multi-head attention</strong>
              ); each head computes its own blends and the model combines the
              heads&rsquo; outputs separately at each token position, allowing
              different heads to track patterns such as grammar links or
              word-sense clues.
            </dd>
          </div>
          <div className={styles.qaCard}>
            <dt>
              Quick question 3: Does one attention chart explain why a model
              chose its output?
            </dt>
            <dd>
              Not by itself. Real models stack many heads across multiple
              layers, and researchers have found that one head&rsquo;s weights
              do not automatically provide a complete explanation of a
              prediction.
            </dd>
          </div>
        </dl>
      </section>

      <section id="transformer">
        <h2 tabIndex={-1}>How layers stack into a transformer.</h2>
        <p>
          Each <strong>layer</strong> in a neural network is one processing
          stage that takes the current vector for every token, transforms it,
          and passes the updated vectors to the next stage.
        </p>
        <p>
          Think of revising a draft across several passes at an editing desk.
          Each pass reads the draft produced by the pass before it, so stacked
          layers can combine local clues into broader patterns across the
          sequence.
        </p>
        <p>
          Although the causal mask already limits each token to earlier
          positions, matching queries and keys alone does not give exact
          distances among earlier words. To help track word order, most
          transformers include a <strong>position</strong> signal — numbers
          giving clues about where each token sits, either combined with
          starting embeddings or applied inside attention.
        </p>
        <p>
          Inside a <strong>transformer block</strong> (one repeated layer in the
          stack), tokens move through two main steps with shortcut paths that
          keep earlier signals available:
        </p>
        <ol className={styles.tryList}>
          <li>
            <strong>Self-attention:</strong> one or more heads mix information
            across active tokens in the sequence.
          </li>
          <li>
            <strong>Feed-forward layer:</strong> a small neural network made of
            weighted neurons and biases (Lesson 6.1) transforms each
            token&rsquo;s vector on its own.
          </li>
        </ol>
        <p>
          Older sequence models often read a prompt one word after another,
          waiting for earlier steps to finish. Within each transformer block,
          all positions in the already-given text can be processed together in
          parallel on the initial pass; when generating new text, the model
          still appends one token at a time (Lesson 2.2) and can reuse saved
          calculations from earlier positions.
        </p>
        <p>
          It works like a multi-station assembly line where a whole batch of
          items moves through Station 1 together and then Station 2 together,
          rather than holding back item 2 until item 1 leaves the factory. After
          the final layer, the vector at the last token position
          (&ldquo;bank&rdquo;) is scored across the vocabulary to pick candidate
          next tokens.
        </p>
        <figure className={styles.figure}>
          <Image
            src={transformerStackImg}
            alt="Inside a transformer stack. Initial pass on an excerpt; new tokens follow one by one. Card Excerpt + position (quiet, river, bank) flows left to right through Layer 1 block (Self-attention down to Feed-forward), Layer 2 block (Self-attention down to Feed-forward), Final 'bank' vector, and Next-token scores (water, trail, to). Analogy: An editing desk where each pass updates all words together. Key takeaways: All positions run both steps per block; Initial pass runs tokens in parallel; Final 'bank' vector scores next tokens."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            Two blocks illustrate the pattern using the final three words of our
            excerpt; production transformers often stack dozens of blocks before
            scoring the next token from the final position.
          </figcaption>
        </figure>
      </section>

      <Check
        id="check"
        question="In one illustrative attention head for 'She walked past the quiet river bank,' the focus word 'bank' places a 54% attention weight on 'river.' What does that 54% weight represent?"
        options={[
          "The probability that the model will generate the word 'river' as the next token.",
          "The factor (0.54) that multiplies 'river's' key vector so the model permanently stores a link from 'bank' to 'river.'",
          "The factor (0.54) that multiplies 'river's' value vector before adding it with the other active tokens' weighted values into 'bank's' blend.",
          "Evidence that the model consciously recognizes a real-world riverbank and knows the sentence is true.",
        ]}
        correct={2}
        explanation="In self-attention, a 54% weight multiplies the value vector from 'river' by 0.54 and sums it with the weighted value vectors from the other active tokens to form 'bank's' blend for this sequence."
        wrongFeedback={[
          "Attention weights over active input tokens are not next-token output probabilities; output scores across the vocabulary happen after the transformer stack finishes.",
          "Keys are used to score matches rather than supply the blended content, and training tunes the learned numbers that build queries, keys, and values rather than freezing attention weights — 'savings bank' produces different weights.",
          "In self-attention, a 54% weight multiplies 'river's' value vector by 0.54 inside this head's blend.",
          "A high attention weight is a numeric blending proportion used for prediction, not conscious awareness or a check on real-world truth.",
        ]}
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">Key takeaway</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            Self-attention lets each token borrow weighted information from
            relevant neighbors through numeric query-key matching and value
            blending — not human awareness. On an initial pass, stacked
            attention and feed-forward layers can process all given tokens in
            parallel before generating new text one token at a time.
          </p>
        </div>
      </section>
    </LessonFrame>
  );
}
