import Image from "next/image";
import { LessonFrame } from "../../LessonFrame";
import { Check } from "../../Check";
import { DenoisingLab } from "./DenoisingLab";
import forwardNoisingImage from "./images/forward-noising.webp";
import denoisingImage from "./images/denoising.webp";
import styles from "./lesson.module.css";

export default function Lesson() {
  return (
    <LessonFrame
      number="02"
      chapter={{
        label: "Multimodal, Adaptation and Alignment",
        href: "/course/chapter-7",
      }}
      title="How diffusion image models work"
      lead="Some image models start from random static and remove a little at each step until a picture appears. This lesson explains how that works and where it has limits."
    >
      <section id="roadmap">
        <h2 tabIndex={-1}>
          Generation can start from static and remove a little at each step.
        </h2>
        <p>
          This lesson defines eight terms in order:{" "}
          <strong>image generation model</strong>, <strong>text prompt</strong>,{" "}
          <strong>noise</strong>, <strong>diffusion model</strong>,{" "}
          <strong>forward process</strong>, <strong>denoiser</strong>,{" "}
          <strong>sampler</strong>, and <strong>memorisation</strong>.
        </p>
        <p>
          An <strong>image generation model</strong> is a model trained to
          produce a picture. A <strong>text prompt</strong> is a written request
          to the model, such as &ldquo;a glowing ball on a dark
          background.&rdquo;
        </p>
        <div className={styles.example}>
          <strong>Running example: a 6×6 glowing ball</strong>
          <p>
            Our clean picture is a 6×6 grid of brightness values from 0 (dark)
            to 9 (bright). The bright cells form a ball in the middle. The lab
            later blends this picture with fixed static, so every number can be
            checked by hand.
          </p>
        </div>
      </section>

      <section id="families">
        <h2 tabIndex={-1}>
          Image generation models can make pictures in different ways.
        </h2>
        <p>
          <strong>Noise</strong> here means random variation, like the static on
          an old TV, that hides the picture underneath. A{" "}
          <strong>diffusion model</strong> learns to undo added noise. This
          lesson applies it to images.
        </p>
        <p>
          Diffusion is one approach. Other image generation models use other
          methods. <strong>Autoregressive</strong> models write an image piece
          by piece in a sequence, usually in a fixed order (some models use
          other orders). <strong>GANs</strong> (generative adversarial networks)
          train a generator, an image-making network, against a discriminator
          that tries to tell its outputs from real pictures. Diffusion is a
          major family, but it is not the only one.
        </p>
        <p>
          Think of two ways to build a sandcastle: carve one from a block, or
          pile grains one at a time. Both can end with a castle. The analogy
          shows that methods differ; it does not say which method any given
          model uses.
        </p>
      </section>

      <section id="add-noise">
        <h2 tabIndex={-1}>
          The forward process gradually replaces image signal with noise.
        </h2>
        <p>
          The <strong>forward process</strong> weakens the original picture's
          contribution, called the image signal, and adds random noise at each
          step. In the original denoising diffusion probabilistic model (DDPM)
          paper, a schedule sets how much noise to add at each step. By the last
          step, the picture is close to pure noise. In DDPM training, each time
          a training image is selected, a step is chosen uniformly at random and
          a noisy picture is made directly at that step. The model receives the
          step number and the noisy picture, and learns to predict the noise
          used to make it.
        </p>
        <div className={styles.example}>
          <strong>Worked example: one cell of the ball</strong>
          <p>
            The clean cell at row 2, column 2 is 9 (bright). Rows and columns
            count from 0, so this is the third row and third column. Its noise
            value is 2. The lab mixes them with a straight line: shown = signal
            share × 9 + (1 − signal share) × 2, where the signal share is the
            fraction of the picture kept (from 0 to 1). A signal share of 1
            gives 9. A signal share of 0.5 gives 5.5. A signal share of 0 gives
            2. The original DDPM method sets the amount of noise to add at each
            step in advance; other methods vary the noise levels or step sizes,
            and the straight line here is a simplification that keeps the
            arithmetic easy.
          </p>
        </div>
        <figure className={styles.figure}>
          <Image
            src={forwardNoisingImage}
            alt="Forward noising: a glowing ball on a dark square is covered by more static at each step. Four frames labelled Clean image, Add a little noise, Mostly noise, and Nearly pure noise, with one shared label, Add noise step by step, above the arrows. Key takeaways: Each step adds random noise. Later steps hide the picture. With the original DDPM schedule, the last step is close to pure noise. Analogy: like TV static slowly covering a photo."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            The arrows show the image signal weakening as noise is added. With
            the original DDPM schedule, the last frame is close to pure noise.
            In DDPM training, the model gets a noisy picture built directly at
            one randomly chosen step. The picture is an illustration; the lab
            uses the 6x6 grid.
          </figcaption>
        </figure>
        <p>
          Everyday example: a voice note recorded in a noisy street. At first
          the words are clear; as the hiss grows, you can no longer make them
          out.
        </p>
      </section>

      <section id="denoise">
        <h2 tabIndex={-1}>
          Generation reverses the noising process, from static to a picture.
        </h2>
        <p>
          In the standard setup described here, a <strong>denoiser</strong> is a
          model trained to predict the noise in a noisy picture. It takes the
          current picture and the current step number, and for text-guided
          images also the encoded <strong>text prompt</strong> (the prompt
          represented as numbers by an encoder, as in Lesson 7.1). It outputs
          its noise prediction.
        </p>
        <p>
          A <strong>sampler</strong> is the loop that makes a new image. It
          starts from random static, asks the denoiser for its prediction, and
          uses that prediction and the step number to compute the next, usually
          less noisy, picture. It repeats until the last step. In the standard
          DDPM method, the sampler multiplies the noise prediction by a factor
          set by the step number and subtracts it from the current picture. It
          then rescales the result by multiplying it by a second factor set by
          the step number. At every step except the last, it also adds fresh
          random noise scaled by a third factor set by the step number. The
          figure below shows the inputs and output of one simplified sampler
          step. It leaves out rescaling and fresh noise.
        </p>
        <p>
          The original DDPM paper uses 1,000 steps in its experiments. Faster
          samplers such as DPM-Solver (Lu et al., 2022) use far fewer steps, and
          some distilled models (trained to reach similar results in fewer
          steps) generate in one or a few steps, so the step count is a design
          choice.
        </p>
        <p>
          Many systems run this loop in latent space, a space of compact image
          representations. A decoder turns the final representation into pixels.
          This costs less compute (Rombach et al., 2022).
        </p>
        <figure className={styles.figure}>
          <Image
            src={denoisingImage}
            alt="One denoising step: a frame of static labelled Noisy picture and a Step number input both enter a Denoiser box, which outputs Predicts the noise. That output points down into a step labelled Simplified sampler step. The noisy picture and the step number also go into that step, giving a frame labelled Less noisy picture. Key takeaways: The denoiser predicts the noise. DDPM rescales at each step and adds fresh noise except at the final step. The sampler repeats its full update. Analogy: like sharpening a blurry photo bit by bit."
            sizes="(max-width: 760px) 100vw, 720px"
          />
          <figcaption className="micro">
            One simplified step is shown. The change is exaggerated so you can
            see the direction of the update. The figure leaves out rescaling and
            fresh noise. The sampler repeats its update through the final
            scheduled step. The figure also leaves out the text prompt that
            text-guided models take.
          </figcaption>
        </figure>
        <p>
          Everyday example: sharpening a blurry photo in an editor, one small
          adjustment at a time. The editor does not predict noise, so this is an
          analogy for the repeated small steps only, because blur is not noise.
        </p>
      </section>

      <section id="practice">
        <h2 tabIndex={-1}>Predict before you reveal.</h2>
        <p>
          At step k of 10, the signal share is k out of 10. Step 5 is 50%
          picture and 50% static.
        </p>
        <div className={styles.quickQuestions}>
          <dl>
            <div>
              <dt>
                Before you move the slider: what does cell (2, 2) show at step
                7?
              </dt>
              <dd>
                <details>
                  <summary>Show answer for the step 7 prediction</summary>
                  6.9. Seven tenths of 9 is 6.3, and three tenths of 2 is 0.6,
                  so the total is 6.9.
                </details>
              </dd>
            </div>
            <div>
              <dt>
                Before you press Back to static: what does cell (2, 2) show
                after the reset?
              </dt>
              <dd>
                <details>
                  <summary>Show answer for the reset prediction</summary>
                  2.0. The grid is static, so the cell shows its noise value, 2,
                  with no picture in it.
                </details>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="explore">
        <h2 tabIndex={-1}>Step the lab from static toward the picture.</h2>
        <p>
          The slider runs from static at step 0 to the glowing ball at step 10.
          Each step is a fixed blend, so the same position always shows the same
          numbers.
        </p>
        <p>Try it in this order:</p>
        <ol className={styles.trySteps}>
          <li>Leave the step at 0. The grid is static.</li>
          <li>
            Move the slider to step 5. Read the cell at row 2, column 2 in the
            readout.
          </li>
          <li>Move to step 10. The grid shows the ball.</li>
          <li>
            Press Back to static, then move the slider one step at a time. Find
            the first step where the worked cell (row 2, column 2) reads above 7
            in the readout.
          </li>
        </ol>
        <DenoisingLab />
      </section>

      <section id="memorisation">
        <h2 tabIndex={-1}>
          A standard diffusion model is not a lookup, but close copies can
          happen.
        </h2>
        <p>
          A standard diffusion model does not keep a library of pictures to copy
          from. It keeps <strong>learned weights</strong>, the numbers adjusted
          during training, though the weights can still hold close copies of
          some training images. In the standard sampler described in the
          denoising section, the DDPM sampler uses the learned weights, the
          initial random static, and fresh noise drawn during sampling.
          Text-guided versions also use the encoded prompt, so no stored picture
          is looked up.
        </p>
        <p>
          That does not rule out close copies. <strong>Memorisation</strong>{" "}
          means the model learned enough about a specific training image to
          reproduce a near-copy. Carlini et al. (2023) reported that image
          diffusion models, including Stable Diffusion and Imagen, emitted some
          training images in their tests, including photos of individual people
          and trademarked logos. Repeated images in the training data were one
          factor the authors examined. This lesson does not give the exact
          conditions under which that happens.
        </p>
        <p>
          Analogy: a cook who learned from many recipes can invent new dishes,
          but may sometimes recall one recipe word for word. The analogy shows
          both possibilities; it does not give how often either happens.
        </p>
        <div className={styles.quickQuestions}>
          <h3>Quick questions</h3>
          <dl>
            <div>
              <dt>
                Does a standard diffusion model store every training picture?
              </dt>
              <dd>No. It keeps learned weights, not a library of pictures.</dd>
            </div>
            <div>
              <dt>
                Can a generated image be a close copy of a training image?
              </dt>
              <dd>
                Yes, sometimes. A near-copy can be evidence of memorisation, and
                it is why researchers study it.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Check
        id="check"
        question="Which statement about diffusion image models is accurate?"
        options={[
          "Image generation models always copy the closest stored image.",
          "All image generation models are diffusion models that remove noise.",
          "A standard diffusion model starts from noise and removes it in small, repeated steps.",
          "A diffusion model always writes the whole image in one step from the prompt.",
        ]}
        correct={2}
        explanation="Standard diffusion starts from noise and repeatedly removes noise in small steps. Autoregressive models and GANs are other approaches."
        wrongFeedback={[
          "A standard diffusion model does not keep a library of training pictures to copy. It keeps learned weights. Close copies are a separate risk, covered in the memorisation section.",
          "Diffusion is one family. Autoregressive models and GANs are other approaches.",
          "",
          "Standard diffusion repeats denoising steps. Some distilled models can generate in one or a few steps, so one step is possible but not always the case.",
        ]}
      />

      <section id="takeaway" className={styles.takeaway}>
        <h2 tabIndex={-1}>Take this with you.</h2>
        <p>
          A diffusion model learns to undo noise. Standard iterative diffusion
          starts from static and turns it into a picture with repeated sampler
          updates. The figure shows one simplified update. The output is
          produced from learned weights, but a close copy of a training image
          can still happen.
        </p>
      </section>
    </LessonFrame>
  );
}
