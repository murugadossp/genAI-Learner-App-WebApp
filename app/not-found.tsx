import type { Metadata } from "next";
import { ErrorState } from "../src/studio/ErrorState";
import Shell from "../src/studio/Shell";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested GenPrimer page could not be found.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <Shell>
      <ErrorState variant="not-found" />
    </Shell>
  );
}
