// Kept apart from metadata.ts so client components can use these without
// pulling the curriculum into the browser bundle.
export const SITE_URL = "https://academy.genprimer.com";
export const SITE_NAME = "GenPrimer";
export const ORGANIZATION_URL = "https://www.genprimer.com";

// Every lesson, chapter and lab page has its own share image at a path that
// mirrors the page. See app/share-image/[...path]/route.tsx.
export function shareImagePath(pagePath: string): string {
  return `/share-image${pagePath}.png`;
}
