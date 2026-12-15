"use client";
export function ThemeToggle({ label }: { label?: string }) {
  function toggle() {
    const root = document.documentElement;
    const current =
      root.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("genai-theme", next);
    } catch {}
  }
  const text = label?.replace(/^◐\s*/, "").trim();
  return (
    <button type="button" onClick={toggle} aria-label="Switch color theme">
      <span aria-hidden="true">◐</span>
      {text ? ` ${text}` : null}
    </button>
  );
}
