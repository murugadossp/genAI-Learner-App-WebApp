import { ImageResponse } from "next/og";

export const alt = "GenPrimer — Interactive AI Learning Studio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const tracks = [
  { label: "Foundations of AI", bg: "#e9edff", color: "#304fe8" },
  { label: "GenAI Basics", bg: "#dce9a7", color: "#202d29" },
  { label: "Python for AI", bg: "#f5c38a", color: "#202720" },
  { label: "Mathematics for AI", bg: "#edf0e7", color: "#202720" },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#f8f7f3",
        color: "#202720",
        padding: "56px 64px",
        fontFamily: "sans-serif",
        border: "12px solid #202d29",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              backgroundColor: "#202d29",
              color: "#dce9a7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            G
          </div>
          <div
            style={{
              fontSize: "34px",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#202720",
            }}
          >
            GenPrimer
          </div>
        </div>
        <div
          style={{
            display: "flex",
            backgroundColor: "#e9edff",
            color: "#304fe8",
            fontSize: "18px",
            fontWeight: 700,
            letterSpacing: "0.08em",
            padding: "10px 20px",
            borderRadius: "999px",
          }}
        >
          INTERACTIVE AI LEARNING STUDIO
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "22px",
          maxWidth: "960px",
        }}
      >
        <div
          style={{
            fontSize: "64px",
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: "#202720",
          }}
        >
          Understand AI. Get your hands on the ideas.
        </div>
        <div
          style={{
            fontSize: "28px",
            lineHeight: 1.4,
            color: "#62695f",
          }}
        >
          Visual lessons and interactive labs from foundations and mathematics
          to LLMs, RAG, and agents.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid #dcded4",
          paddingTop: "28px",
        }}
      >
        <div style={{ display: "flex", gap: "14px" }}>
          {tracks.map((track) => (
            <div
              key={track.label}
              style={{
                display: "flex",
                backgroundColor: track.bg,
                color: track.color,
                fontSize: "19px",
                fontWeight: 600,
                padding: "10px 18px",
                borderRadius: "12px",
              }}
            >
              {track.label}
            </div>
          ))}
        </div>
        <div
          style={{
            fontSize: "20px",
            fontWeight: 600,
            color: "#304fe8",
          }}
        >
          academy.genprimer.com
        </div>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
