const MIN_SHARE_OF_WORDS_FOUND = 0.8;

function toWords(text: string): string[] {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Guards against promises the model made up. Speech models and language models
 * can differ on small words, so a few misses are allowed.
 */
export function isRealQuote(quote: string, transcript: string): boolean {
  const quoteWords = toWords(quote);
  if (quoteWords.length === 0) {
    return false;
  }

  const spokenWords = new Set(toWords(transcript));
  const found = quoteWords.filter((word) => spokenWords.has(word));
  return found.length / quoteWords.length >= MIN_SHARE_OF_WORDS_FOUND;
}
