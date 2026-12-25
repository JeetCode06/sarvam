const DEVANAGARI_ZERO = 0x0966;
const SCRIPT_BLOCK_SIZE = 0x80;

/** Turns ১০ or १० into 10. Indian scripts keep their digits at equal steps. */
export function toWesternDigits(text: string): string {
  return text.replaceAll(/[\u0966-\u0D6F]/g, (letter) => {
    const digit = (letter.charCodeAt(0) - DEVANAGARI_ZERO) % SCRIPT_BLOCK_SIZE;
    return digit <= 9 ? String(digit) : letter;
  });
}
