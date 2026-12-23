import { LabPage, labMetadata } from "../../../src/labs/LabPage";
import { nextWordLab } from "../../../src/labs/labs";
import { GenerationLab } from "../../../src/lessons/genai-basics/c2-02/GenerationLab";

export const metadata = labMetadata(nextWordLab);

export default function Page() {
  return (
    <LabPage
      lab={nextWordLab}
      wide
      interactive={<GenerationLab returnLabel="Return to lab" />}
    >
      <p>
        A chatbot writes its reply one small piece at a time. The model rates
        every possible next piece of text, one is chosen, and the longer text
        goes back in for another round.
      </p>
      <p>
        Watch the list of candidates after each step: a new word changes what is
        likely to follow it. The percentages measure how well a word fits, not
        whether the sentence is true. They were written by hand for this lab; a
        real model works out its own over many thousands of options.
      </p>
    </LabPage>
  );
}
