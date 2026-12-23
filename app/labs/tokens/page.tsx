import { LabPage, labMetadata } from "../../../src/labs/LabPage";
import { tokensLab } from "../../../src/labs/labs";
import { TokenLab } from "../../../src/lessons/genai-basics/c2-01/TokenLab";

export const metadata = labMetadata(tokensLab);

export default function Page() {
  return (
    <LabPage lab={tokensLab} interactive={<TokenLab />}>
      <p>
        Language models do not take in whole sentences. Software called a
        tokenizer first cuts the text into chunks, and each chunk is swapped for
        a number the model can work with.
      </p>
      <p>
        Try a long word, a name or some code. The number of pieces climbs faster
        than the number of words. Limits and prices for AI models are usually
        quoted in tokens, so a word count can mislead you. This lab cuts text
        with one simple rule; a real tokenizer learns its chunks from data and
        will cut differently.
      </p>
    </LabPage>
  );
}
