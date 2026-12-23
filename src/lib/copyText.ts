// Copies text, falling back to a hidden textarea where the Clipboard API is
// missing or blocked. Resolves to whether the copy worked.
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focused = document.activeElement as HTMLElement | null;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      // Copying is blocked; the caller shows the text instead.
    }
    textarea.remove();
    focused?.focus();
    return copied;
  }
}
