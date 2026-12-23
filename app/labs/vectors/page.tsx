import { LabPage, labMetadata } from "../../../src/labs/LabPage";
import { vectorsLab } from "../../../src/labs/labs";
import { VectorSimilarityLab } from "../../../src/lessons/mathematics-for-ai/math-01/VectorSimilarityLab";

export const metadata = labMetadata(vectorsLab);

export default function Page() {
  return (
    <LabPage lab={vectorsLab} interactive={<VectorSimilarityLab />}>
      <p>
        Search and recommendation systems often store each item as a list of
        numbers, which you can picture as an arrow. Here, q is what someone
        wants and v is an item you can move. Items that point the same way as q
        are a closer match.
      </p>
      <p>
        The three scores ask different questions. Cosine similarity looks only
        at direction, the dot product also rewards longer arrows, and distance
        measures the gap between the tips. Compare presets b and e to see them
        disagree, then normalize both arrows to length 1 and watch them line up.
      </p>
    </LabPage>
  );
}
