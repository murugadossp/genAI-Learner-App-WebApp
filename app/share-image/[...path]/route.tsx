import { ImageResponse } from "next/og";
import { ShareCard, shareCardSize } from "../../../src/studio/ShareCard";
import { shareImages } from "../../../src/studio/shareImages";
import { shareImagePath } from "../../../src/studio/site";

// One route draws every lesson, chapter and lab share image at build time.
// Any other path, including a draft lesson in production, is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return [...shareImages.keys()].map((page) => ({
    // Drop the leading "/share-image".
    path: shareImagePath(page).split("/").slice(2),
  }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const page = `/${(await params).path.join("/")}`.replace(/\.png$/, "");
  const image = shareImages.get(page);
  if (!image) return new Response(null, { status: 404 });
  return new ImageResponse(
    <ShareCard
      label={image.label}
      title={image.title}
      titleSize={76}
      text={image.text}
      chips={[
        ...(image.chapter
          ? [{ label: image.chapter, bg: "#dce9a7", color: "#202d29" }]
          : []),
        { label: "Free, no sign-up", bg: "#edf0e7", color: "#202720" },
      ]}
    />,
    { ...shareCardSize },
  );
}
