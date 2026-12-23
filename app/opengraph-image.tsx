import { ImageResponse } from "next/og";
import { ShareCard, shareCardSize } from "../src/studio/ShareCard";

export const alt = "GenPrimer — Interactive AI Learning Studio";
export const size = shareCardSize;
export const contentType = "image/png";

const tracks = [
  { label: "Foundations of AI", bg: "#e9edff", color: "#304fe8" },
  { label: "GenAI Basics", bg: "#dce9a7", color: "#202d29" },
  { label: "Python for AI", bg: "#f5c38a", color: "#202720" },
  { label: "Mathematics for AI", bg: "#edf0e7", color: "#202720" },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    <ShareCard
      label="INTERACTIVE AI LEARNING STUDIO"
      title="Understand AI. Get your hands on the ideas."
      text="Visual lessons and interactive labs from foundations and mathematics to LLMs, RAG, and agents."
      chips={tracks}
    />,
    { ...size },
  );
}
