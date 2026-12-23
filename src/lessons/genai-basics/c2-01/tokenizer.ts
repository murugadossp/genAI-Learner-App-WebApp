export type Token = { id: number; text: string };
export type Tokenize = (text: string) => Token[];

let pending: Promise<Tokenize> | null = null;

// Loads OpenAI's o200k_base tokenizer on demand (about 1 MB compressed), so it
// never slows the first page load. A failed download can be retried.
export function loadTokenizer(): Promise<Tokenize> {
  pending ??= import("gpt-tokenizer/encoding/o200k_base").then(
    ({ encode, decode }) =>
      (text: string) =>
        // Treat markers such as <|endoftext|> as ordinary typed text.
        encode(text, { disallowedSpecial: new Set() }).map((id) => ({
          id,
          text: decode([id]),
        })),
    (error) => {
      pending = null;
      throw error;
    },
  );
  return pending;
}
