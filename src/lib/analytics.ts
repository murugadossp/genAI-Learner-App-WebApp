export type AcademyAnalyticsEvent =
  "academy_page_view" | "lesson_view" | "lesson_completed" | "auth_signed_in";

export function trackEvent(
  event: AcademyAnalyticsEvent,
  props?: Record<string, string | number | undefined>,
): void {
  try {
    if (typeof window === "undefined") {
      return;
    }
    if (typeof navigator !== "undefined" && navigator.webdriver === true) {
      return;
    }
    const configuredOrigin = process.env.NEXT_PUBLIC_ANALYTICS_ORIGIN;
    if (
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1") &&
      !configuredOrigin
    ) {
      return;
    }
    const baseUrl = (configuredOrigin || "https://quiz.genprimer.com").replace(
      /\/+$/,
      "",
    );
    const url = `${baseUrl}/api/analytics/event`;
    void fetch(url, {
      method: "POST",
      credentials: "include",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        surface: "academy",
        path: window.location.pathname,
        props,
      }),
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt the user experience or log console errors.
  }
}
