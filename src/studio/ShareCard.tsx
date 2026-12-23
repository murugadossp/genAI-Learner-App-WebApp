export const shareCardSize = { width: 1200, height: 630 };

export type Chip = { label: string; bg: string; color: string };

// The 1200x630 layout behind every share image, drawn by next/og (flexbox and
// inline styles only). Colors are the light theme's: images have one theme.
export function ShareCard({
  label,
  title,
  titleSize = 64,
  text,
  chips,
}: {
  label: string;
  title: string;
  titleSize?: number;
  text?: string;
  chips: Chip[];
}) {
  return (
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
          {label}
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
            fontSize: `${titleSize}px`,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: "#202720",
          }}
        >
          {title}
        </div>
        {text && (
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#62695f",
            }}
          >
            {text}
          </div>
        )}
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
          {chips.map((chip) => (
            <div
              key={chip.label}
              style={{
                display: "flex",
                backgroundColor: chip.bg,
                color: chip.color,
                fontSize: "19px",
                fontWeight: 600,
                padding: "10px 18px",
                borderRadius: "12px",
              }}
            >
              {chip.label}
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
    </div>
  );
}
