import Image from "next/image";
import detector_limits_img from "./images/detector-limits.webp";
import provenance_vs_truth_img from "./images/provenance-vs-truth.webp";
import evidence_path_layers_img from "./images/evidence-path-layers.webp";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { ClaimInspectorLab } from "./ClaimInspectorLab";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="12.5"
      chapter={{
        label: "Responsible AI, Safety and Security",
        href: "/course/chapter-12",
      }}
      title="Misinformation and synthetic media"
      lead="Generative tools make fake text, photos, audio, and video cheaper to produce, while real media can still mislead when paired with a false caption. Assessing a claim well means treating detectors and attached file details as limited clues and verifying outside the post."
    >
      <section id="why-claims-mislead">
        <h2 tabIndex={-1}>
          Misleading posts do not always need AI—and detectors miss both ways.
        </h2>
        <p>
          In this lesson you will evaluate a viral claim across three kinds of
          checks, each answering a different question: a{" "}
          <strong>pattern-based detector</strong> (a tool run after a file is
          made that inspects statistical or visual patterns to guess whether AI
          generated it), <strong>provenance</strong> (a recorded history of how
          a file was created and edited, such as signed{" "}
          <strong>metadata</strong>—information stored with a file—or embedded
          watermarks), and an <strong>evidence path</strong> (pausing before
          sharing, then leaving the post via <strong>lateral reading</strong> to
          check the source, original context, and <strong>corroboration</strong>
          —whether separate reliable sources back up the claim).
        </p>
        <p>
          Not all synthetic media is misleading, and misleading posts do not
          require AI. Two common ways posts mislead—which can also appear
          together in the same post—are <strong>synthetic media</strong>{" "}
          (AI-generated or AI-edited text, images, audio, or video) and{" "}
          <strong>reframed media</strong> (real media paired with a false time,
          place, or caption). Our running example is{" "}
          <strong>Riverbend Transit</strong>, a fictional regional rail and bus
          agency.
        </p>
        <p>
          During morning rush hour, a post goes viral claiming:{" "}
          <em>
            &ldquo;Breaking: Riverbend Main Bridge closed until next month after
            structural crack — shuttle buses only.&rdquo;
          </em>{" "}
          It attaches a dramatic photo of a cracked concrete pier and a short
          audio clip sounding like the transit director announcing a closure.
        </p>
        <p>
          Many people reach for a pattern-based detector first, assuming it can
          settle the question on its own. In practice, pattern-based detectors
          can fail in both directions:
        </p>
        <ul>
          <li>
            <strong>False negative</strong> (AI-created content the detector
            misses): resizing, lossy compression, cropping, paraphrasing, or a
            newer generative model can erase the statistical clues a detector
            relies on.
          </li>
          <li>
            <strong>False positive</strong> (human-created content the detector
            flags as AI): short, formulaic human writing—such as a standard
            transit delay notice—and heavily compressed real photos can trigger
            high AI scores, and studies have found some text detectors
            disproportionately flag writing by people writing in a second
            language.
          </li>
        </ul>
        <p>
          Even major labs have struggled to make text detection reliable on its
          own. In its English-language evaluation set, OpenAI&apos;s 2023 AI
          text classifier identified 26% of AI-written text as &ldquo;likely
          AI-written&rdquo; while falsely flagging 9% of human-written text, and
          OpenAI retired the tool in July 2023 due to low accuracy. Exact error
          rates vary by tool, medium, and edits, so treat any detector score as
          a weak clue rather than proof.
        </p>
        <figure className={styles.figure}>
          <Image
            src={detector_limits_img}
            alt="Why pattern-based detectors err: two left-to-right tracks. Top track shows an AI-generated clip that is Compressed before reaching a Pattern detector, producing a False negative (Misses AI fake). Bottom track shows a Human transit notice with Formulaic text reaching a Pattern detector, producing a False positive (Flags human work). Analogy: like a counterfeit-bill pen that misses a new fake yet flags a worn real bill."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            A single pattern-based detector can miss compressed or edited
            synthetic media (false negative) and flag genuine human work (false
            positive).
          </figcaption>
        </figure>
        <p>
          Everyday example: a store counterfeit-bill pen can miss a newer fake
          printed on different paper while flagging a genuine bill that went
          through the washing machine.
        </p>
      </section>

      <section id="provenance-and-context">
        <h2 tabIndex={-1}>
          Provenance tracks a file&apos;s history, not whether a claim is true.
        </h2>
        <p>
          Because guessing from patterns after a file is made is fragile,
          standards bodies such as NIST (in its AI 100-4 overview) emphasize{" "}
          <strong>provenance data tracking</strong>—recording how a file was
          created or edited at the source rather than guessing afterward. Two
          widely used provenance approaches are:
        </p>
        <ul>
          <li>
            <strong>Signed metadata</strong> (such as{" "}
            <strong>Content Credentials</strong> under the C2PA standard): a
            tamper-evident record attached to a file that binds signed
            assertions—for example, which camera, editor, or AI tool signed
            it—to the file&apos;s data.
          </li>
          <li>
            <strong>Embedded watermarks</strong>: subtle signals woven directly
            into pixels, audio waves, or text token patterns during generation;
            depending on the watermark design and the edit, a compatible reader
            may still spot them after light changes, though heavy edits or
            regeneration can disrupt them.
          </li>
        </ul>
        <p>
          Provenance is valuable when it survives intact, yet it has two major
          limits you must keep in mind when assessing a viral post:
        </p>
        <ul>
          <li>
            <strong>Metadata stripping:</strong> social platforms, messaging
            apps, and screenshots routinely remove attached metadata to save
            bandwidth or protect privacy. Many authentic cameras and apps also
            never attach Content Credentials in the first place. Because of
            that, <strong>missing provenance proves nothing</strong>—it does not
            show whether a file is real or AI-generated.
          </li>
          <li>
            <strong>File history is not claim truth:</strong> a validated
            credential ties signed assertions to a file, though its history may
            be partial and a signed capture date is still an assertion. Even a
            genuine, unedited camera photo can be paired with a false caption—a
            real 2019 flood photo from another city reposted as today&apos;s
            Riverbend Main Bridge.
          </li>
        </ul>
        <figure className={styles.figure}>
          <Image
            src={provenance_vs_truth_img}
            alt="Provenance tracks history, not truth: two left-to-right tracks. Top track shows a Signed file going through Social upload to Metadata stripped, ending at Missing tag proves nothing. Bottom track combines a Real 2019 photo plus a False today caption, ending at Real file, false claim. Analogy: a real store receipt proves when it printed, not who the item was for."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            Social uploads routinely strip provenance tags, and even a genuine
            photo can be reframed with a false caption.
          </figcaption>
        </figure>
        <p>
          Everyday example: a genuine dated receipt from a grocery store records
          a time and place of printing, not that the person holding it bought
          those groceries for you today.
        </p>
      </section>

      <section id="evidence-path">
        <h2 tabIndex={-1}>Follow the evidence path outside the post.</h2>
        <p>
          When professional fact-checkers encounter an unfamiliar post, they
          rarely stare harder at the post itself. Instead, research from the
          Digital Inquiry Group (formerly the Stanford History Education Group)
          and verification guides like Mike Caulfield&apos;s SIFT method
          highlight <strong>lateral reading</strong>: pausing, leaving the post,
          and checking what independent sources say. You do not need to run a
          detector or provenance check first—going straight to reliable primary
          or independent sources is often the fastest step.
        </p>
        <p>
          In the Riverbend Bridge example, file-level checks alone leave you
          stuck: a pattern-based detector gives the compressed photo a low AI
          score, and the social upload has no Content Credentials. Following the{" "}
          <strong>evidence path</strong> outside the post resolves the claim:
        </p>
        <ol>
          <li>
            <strong>Stop and pause:</strong> urgency or alarm (&ldquo;closed
            until next month!&rdquo;) is a cue to wait before forwarding.
          </li>
          <li>
            <strong>Check the source:</strong> who posted it? In this example,
            the account was created two days ago—not Riverbend Transit&apos;s
            official channel.
          </li>
          <li>
            <strong>Trace original context:</strong> a reverse image search
            finds the exact bridge-pier photo in a 2019 news report from another
            city&apos;s flood.
          </li>
          <li>
            <strong>Seek independent corroboration:</strong> check Riverbend
            Transit&apos;s live service-alerts page and local traffic feeds
            (distinguishing independent reporting from accounts merely repeating
            the viral post). Both show normal rail service across the bridge,
            contradicting the closure claim, while the audio clip has no
            matching official announcement.
          </li>
        </ol>
        <p>
          As NIST AI 100-4 concludes, no single technical check is enough on its
          own. Each check answers a different question: a detector inspects file
          patterns, provenance checks recorded file history, and outside
          evidence tests whether the claim is <strong>supported</strong>,{" "}
          <strong>contradicted</strong>, or still <strong>unverified</strong>.
        </p>
        <figure className={styles.figure}>
          <Image
            src={evidence_path_layers_img}
            alt="Follow the evidence path outside the post: left-to-right flow where 1. Pattern detector (File-pattern clue) and 2. Provenance (File-history clue) feed into 3. Outside evidence (Check the source, Trace original context, Seek corroboration), leading to Claim assessment (Supported, Contradicted, Unverified). Analogy: got a scary bank text? Close it and call the number on your card. Key takeaways: Pause before sharing urgent claims; Leave the post to check independent sources; Wait when evidence stays unresolved."
            sizes="(min-width: 760px) 720px, 100vw"
          />
          <figcaption className="micro">
            File-level checks are optional clues, not prerequisites; pausing and
            checking outside evidence decides whether a claim is supported,
            contradicted, or still unverified.
          </figcaption>
        </figure>
        <p>
          Everyday example: if you receive an urgent text saying your bank froze
          your card, you do not judge the message by its spelling alone—you
          close the text and call the official number printed on the back of
          your card.
        </p>
      </section>

      <section id="lab">
        <h2 tabIndex={-1}>Inspect a claim and its evidence path.</h2>
        <div className={styles.callout}>
          <h3>Worked example: how to read the layers</h3>
          <p>
            Think of the three checks like investigating a rumor at work: a
            detector score is a quick gut hunch, provenance is a document&apos;s
            stamp (which a photocopy can erase), and outside evidence is
            checking primary or independent sources directly. The best check
            depends on the claim, and you can go straight to outside evidence
            when file checks are missing or ambiguous.
          </p>
          <p>
            <strong>Try it in this order:</strong>
          </p>
          <ol>
            <li>
              Pick a case tab, starting with <strong>1. Bridge closure</strong>.
            </li>
            <li>
              Open <strong>1. Pattern detector</strong> and{" "}
              <strong>2. Provenance check</strong> first, and notice why they
              leave the claim ambiguous on their own.
            </li>
            <li>
              Open <strong>3. Outside evidence</strong>, then choose{" "}
              <strong>Supported</strong>, <strong>Contradicted</strong>, or{" "}
              <strong>Unverified</strong> and compare the feedback across all
              four cases.
            </li>
          </ol>
        </div>
        <ClaimInspectorLab />
      </section>

      <section id="quick-questions" className={styles.quick}>
        <h2 tabIndex={-1}>Quick questions.</h2>
        <dl>
          <dt>
            If an AI detector scores a student&apos;s essay at 90% AI, does that
            prove they used AI?
          </dt>
          <dd>
            No. Pattern-based detectors produce false positives—especially on
            formulaic writing, and some detectors have disproportionately
            flagged writing by people writing in a second language—so a score
            alone is not proof and should be checked against drafts, version
            history, or a conversation.
          </dd>
          <dt>
            A photo has no Content Credentials—does that mean it is
            AI-generated?
          </dt>
          <dd>
            No. Social platforms, messaging apps, and screenshots routinely
            strip metadata, and many genuine cameras do not attach credentials
            at all.
          </dd>
          <dt>
            Can a completely real, unedited photo still be misinformation?
          </dt>
          <dd>
            Yes. Pairing a real photo from another year or place with a false
            caption (reframed media) is one of the most common ways posts
            mislead people.
          </dd>
        </dl>
      </section>

      <Check
        id="check"
        question="A viral post claims a local ferry service cancelled all weekend boats, attaching a blurry video clip. An online pattern-based detector reports '18% AI (likely human)' and the file has no provenance metadata. What is the most reliable next step before sharing the post?"
        options={[
          "Share it right away because an 18% detector score confirms the video is authentic.",
          "Dismiss it as AI-generated immediately because authentic videos always carry Content Credentials metadata.",
          "Leave the post to check the ferry operator's official alerts, local news, and whether the clip appeared online earlier.",
          "Run the clip through a second pattern-based detector and treat the average of both scores as final proof.",
        ]}
        correct={2}
        explanation="Leaving the post for lateral reading—checking official ferry alerts, independent local coverage, and whether the clip is reframed from an earlier event—tests the claim itself, which neither a low detector score nor missing metadata can settle."
        wrongFeedback={[
          "A low score on a blurry clip can be a false negative—and even a genuinely human-shot video can still be reframed from an earlier storm with a false caption.",
          "Social platforms and screenshots routinely strip metadata, and many authentic cameras or apps never attach Content Credentials in the first place, so missing metadata proves nothing.",
          "",
          "Averaging two pattern-based detectors still only inspects file artifacts: it cannot catch a real clip used out of context, and neither score corroborates whether boats are actually cancelled.",
        ]}
      />

      <section id="takeaway">
        <h2 tabIndex={-1}>Take this with you.</h2>
        <div className={styles.takeaway}>
          <ul>
            <li>
              <strong>Detectors are clues, not verdicts:</strong> pattern-based
              tools can miss compressed or edited fakes (false negatives) and
              flag genuine human work (false positives).
            </li>
            <li>
              <strong>Provenance records history, not truth:</strong> signed
              metadata is routinely stripped by apps and screenshots, embedded
              watermarks can be weakened or removed depending on the design and
              edits, and real photos can still carry false captions.
            </li>
            <li>
              <strong>Verify outside the post:</strong> pause before sharing,
              check the source, trace the media&apos;s original context, and
              check reliable primary-source or independent evidence before
              calling a claim supported or contradicted.
            </li>
          </ul>
        </div>
      </section>
    </LessonFrame>
  );
}
