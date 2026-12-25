import { toWesternDigits } from "@/shared/toWesternDigits";
import { spokenAmounts } from "./spokenAmounts";

const LAKH = 100_000;
const CRORE = 10_000_000;

function numbersIn(text: string): number[] {
  const found = toWesternDigits(text).match(/\d[\d,]*(?:\.\d+)?/g) ?? [];
  return found.map((digits) => Number(digits.replaceAll(",", "")));
}

/**
 * A wrong amount read aloud is worse than no voice at all, so this finds any
 * number in a translation that is not in the original. "10 lakh" may stand for
 * 10,00,000, either way round, and "1" may stand for "once".
 */
export function changesNumbers(original: string, translated: string): boolean {
  const allowed = new Set([
    1,
    ...[...numbersIn(original), ...spokenAmounts(original)].flatMap((n) => [
      n,
      n / LAKH,
      n / CRORE,
    ]),
  ]);
  return numbersIn(translated).some((number) => !allowed.has(number));
}
