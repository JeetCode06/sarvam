/** Writes long numbers the Indian way, so 2500000 becomes 25,00,000. */
export function groupDigits(text: string): string {
  return text.replaceAll(/\b\d{5,}\b/g, (digits) =>
    Number(digits).toLocaleString("en-IN"),
  );
}
