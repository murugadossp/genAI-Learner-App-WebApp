// Escapes the characters that could end the script element or start markup, so
// text from the curriculum can never break out of the JSON.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
