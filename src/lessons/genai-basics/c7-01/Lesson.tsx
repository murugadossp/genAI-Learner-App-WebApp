import Image from "next/image";
import Link from "next/link";
import { Check } from "../../Check";
import { LessonFrame } from "../../LessonFrame";
import { MultimodalMatchLab } from "./MultimodalMatchLab";
import generationImg from "./images/generation.webp";
import transcriptionImg from "./images/transcription.webp";
import understandingImg from "./images/understanding.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="01"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
      title="Multimodal AI: text, image, audio, video"
      lead="Some AI products accept more than one kind of data. Three common kinds of request are answering about an input, generating new media, and transcribing speech."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Text, image, audio and video are different kinds of input.
        </h2>
        <p>
          Each kind of data is a <strong>modality</strong>: text, image, audio
          (sound over time) or video (moving pictures, often with sound). An{" "}
          <strong>input</strong> is what you give a model or product, and an{" "}
          <strong>output</strong> is what comes back.
        </p>
        <p>
          A <strong>multimodal</strong> system works with more than one modality
          across its inputs and outputs. That says nothing yet about how well it
          handles each one.
        </p>
        <p>
          This lesson follows one example, a red apple. It sorts requests by the
          result they ask for, not by how the model works inside: that gives{" "}
          <strong>understanding</strong>, <strong>generation</strong> and{" "}
          <strong>transcription</strong>. A model can produce text while doing
          any of them, so the labels describe the request.
        </p>
      </section>

      <section id="inputs">
        <h2 tabIndex={-1}>
          Every input becomes numbers before a model uses it.
        </h2>
        <p>
          A model cannot read a photo or hear a voice note directly. Each input
          is first written as numbers:
        </p>
        <ul className={styles.limitsList}>
          <li>
            <strong>Text</strong> is usually split into short chunks called{" "}
            <strong>tokens</strong>, and each token is represented by a number
            (see Lesson 2.1).
          </li>
          <li>
            <strong>An image</strong> is usually a grid of pixels (tiny coloured
            dots), and each pixel is a set of colour values.
          </li>
          <li>
            <strong>Audio</strong> is usually stored as a list of{" "}
            <strong>samples</strong>, where each sample records the height of a
            sound wave at one instant.
          </li>
          <li>
            <strong>Video</strong> is usually a sequence of{" "}
            <strong>frames</strong>, where each frame is one still image. The
            clip may also have a separate audio track.
          </li>
        </ul>
        <p>
          A learned part of the model, sometimes called an{" "}
          <strong>encoder</strong>, can then turn these numbers into a{" "}
          <strong>vector</strong>, an ordered list of numbers that represents
          the input (the idea from Lesson 6.6). This is one common design, and
          the details vary between systems.
        </p>
        <div className={styles.analogy}>
          <h3>Like a barcode scanner</h3>
          <p>
            A scanner reads a pattern of stripes and turns it into a code the
            till can use. The code is not the product itself, just a form the
            system can work with.
          </p>
        </div>
      </section>

      <section id="understanding">
        <h2 tabIndex={-1}>
          Understanding: a photo goes in and a text answer comes out.
        </h2>
        <p>
          <strong>Understanding</strong> means answering a question about an
          input, or describing it. The input can be an image, audio or video. In
          the example below, the answer is text.
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In our running example:</strong> you upload a photo of a red
            apple on a table and ask, “What fruit is this?” The model replies in
            text: “An apple.”
          </p>
          <p>
            The answer comes from patterns the model learned, and it can be
            wrong. It is not a check against a verified record.
          </p>
        </div>
        <p>
          This is like asking a friend what is in a photo: you show it, they
          answer in words.
        </p>
        <figure className={styles.figure}>
          <Image
            src={understandingImg}
            alt="Infographic: Understanding. A photo of a red apple and a text question, What fruit is this?, go into a model, which outputs the text answer An apple. Analogy: Like asking a friend what is in a photo. Key takeaways: The inputs here are a photo and a question; The output here is text; The answer can be wrong."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The photo and the question are the input, and the text answer is the
            output. No new image is made.
          </figcaption>
        </figure>
      </section>

      <section id="generation">
        <h2 tabIndex={-1}>
          Generation: a text prompt goes in and new media comes out.
        </h2>
        <p>
          <strong>Generation</strong> means creating new media, such as an
          image, audio or a video clip, from an input. In this lesson it means
          new media; a model writing text is covered in Lesson 2.2. Here the
          input is a text prompt, a written request to the model.
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In our running example:</strong> you type “a red apple on a
            table” and ask for a picture. The model makes an image in response
            to that prompt.
          </p>
          <p>
            The output is not guaranteed to be original. It is produced from
            learned patterns, rather than copied from a stored picture.
          </p>
        </div>
        <p>
          An illustrator drawing from a written brief works the same way: the
          words set the request, and the picture is made to match it.
        </p>
        <p>
          The image tool may be a different model from the chat model you type
          to. Products can connect several models behind one screen.
        </p>
        <figure className={styles.figure}>
          <Image
            src={generationImg}
            alt="Infographic: Generation. The text prompt a red apple on a table goes into a model, which outputs a new image. Analogy: Like an illustrator drawing from a written brief. Key takeaways: The input here is text; The output here is an image; Output is not guaranteed to be original."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The prompt is the input and the picture is new media made from it.
          </figcaption>
        </figure>
      </section>

      <section id="transcription">
        <h2 tabIndex={-1}>
          Transcription: speech goes in and written words come out.
        </h2>
        <p>
          <strong>Transcription</strong> means writing down spoken words as
          text. The input is speech, and the output is the same words, written.
        </p>
        <div className={styles.workedBox}>
          <p>
            <strong>In our running example:</strong> you record yourself saying
            “I like red apples.” The transcript is the text “I like red apples.”
          </p>
          <p>
            Transcripts can contain errors, especially with background noise or
            unclear speech.
          </p>
        </div>
        <p>
          Live captions on a video call are an everyday example. Transcription
          writes down what was said. It does not answer questions about the
          recording, which is understanding.
        </p>
        <figure className={styles.figure}>
          <Image
            src={transcriptionImg}
            alt="Infographic: Transcription. A voice recording saying I like red apples goes into a model, which outputs the text I like red apples. Analogy: Like a note-taker writing down what a speaker says. Key takeaways: The input here is speech; The output here is written words; Transcripts can contain errors."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The recording is the input and the written words are the output.
          </figcaption>
        </figure>
      </section>

      <section id="one-model">
        <h2 tabIndex={-1}>
          Multimodal does not mean one model does every task equally.
        </h2>
        <p>
          A product that reads photos, generates images and transcribes audio is
          doing three different tasks. Quality can differ across them. A
          multimodal product may use one model or several behind one interface.
        </p>
        <p>
          One model may read images and answer only in text, while another makes
          images. Knowing one of these facts does not tell you the other.
        </p>
        <div className={styles.analogy}>
          <h3>Like a multi-function printer</h3>
          <p>
            One machine can scan, copy and print. Each job uses different parts,
            and one part can work better than another. Sharing a case does not
            make the jobs equal.
          </p>
        </div>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>Does a model that reads images also make images?</dt>
              <dd>
                Not necessarily. Reading an image and making one are different
                tasks, and a system can do one without the other.
              </dd>
            </div>
            <div>
              <dt>Is transcription the same as understanding audio?</dt>
              <dd>
                Not quite. Transcription asks for the spoken words written down.
                Understanding can ask other things about the same audio.
              </dd>
            </div>
            <div>
              <dt>Is a video just a set of pictures?</dt>
              <dd>
                Partly. It is a sequence of frames, and it often has a sound
                track that a system may handle separately from the frames.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Match each request to the task it needs.</h2>
        <p>
          For each request below, choose the task it needs. The lab shows the
          expected output and why a choice does not fit.
        </p>
        <ol className={styles.steps}>
          <li>Read the input and the request on the first card.</li>
          <li>Choose a task from the list for that card.</li>
          <li>Read the feedback, then try another task if it did not match.</li>
          <li>Select Reset to start again.</li>
        </ol>
        <MultimodalMatchLab />
      </section>

      <Check
        id="check"
        title="Check your understanding."
        question="A product page says its one assistant can read photos, generate images and transcribe voice notes. Which statement is most accurate?"
        options={[
          "It must be one model that performs all three tasks equally well.",
          "Reading photos, generating images and transcribing audio are different tasks, so quality can differ across them, and the product may use several models behind one interface.",
          "It cannot process photos or audio, because those inputs must be typed as text first.",
          "Reading a photo and generating an image are the same task, because both involve pictures.",
        ]}
        correct={1}
        wrongFeedback={[
          "Handling several kinds of data does not require one model, and it does not mean every task is done equally well.",
          "",
          "The product page says it reads photos and transcribes audio, which contradicts this option.",
          "Both use pictures as a medium, but the tasks differ: in the apple example, reading the photo gives a text answer, while generating an image gives new media from a prompt.",
        ]}
        explanation="Multimodal means a system works with more than one kind of data. Each task is its own capability, quality can differ across them, and a product may use one model or several behind one interface."
      />

      <section id="takeaway">
        <div className="takeaway-card">
          <span className="eyebrow">THE TAKEAWAY</span>
          <h2 tabIndex={-1}>Take this with you.</h2>
          <p>
            <strong>
              The input type and the task decide what a system does.
            </strong>{" "}
            Understanding answers a question about an input in text, generation
            makes new media from an input, and transcription writes down speech.
            Do not assume one multimodal product is equally good at all three.
          </p>
        </div>
        <Link className="text-link" href="/course/chapter-7">
          Chapter 7 contents →
        </Link>
      </section>
    </LessonFrame>
  );
}
