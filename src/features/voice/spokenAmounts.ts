const SMALL_NUMBERS =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const FIRST_TEN = 20;

const SIZES: Record<string, number> = {
  hundred: 100,
  thousand: 1000,
  lakh: 100_000,
  lakhs: 100_000,
  crore: 10_000_000,
  crores: 10_000_000,
};

const NUMBER_WORDS = new Map([
  ...SMALL_NUMBERS.map((word, index) => [word, index] as const),
  ...TENS.map((word, index) => [word, FIRST_TEN + index * 10] as const),
]);

/**
 * Finds amounts that English text gives in words, so "one lakh" and
 * "10 lakh" come back as 100000 and 1000000.
 */
export function spokenAmounts(text: string): number[] {
  const words = text.toLowerCase().match(/[a-z]+|\d[\d,]*(?:\.\d+)?/g) ?? [];
  const amounts: number[] = [];
  let sum = 0;
  let part = 0;

  for (const word of [...words, ""]) {
    const size = SIZES[word];
    const value = readValue(word);
    if (size) {
      sum += (part || 1) * size;
      part = 0;
    } else if (value !== undefined && continues(part, value)) {
      part += value;
    } else {
      amounts.push(sum + part);
      sum = 0;
      part = value ?? 0;
    }
  }
  return amounts.filter((amount) => amount > 0);
}

function readValue(word: string): number | undefined {
  return /^\d/.test(word)
    ? Number(word.replaceAll(",", ""))
    : NUMBER_WORDS.get(word);
}

/** "Twenty five" is one number, but "two three" is two. */
function continues(part: number, value: number): boolean {
  return part === 0 || (part >= FIRST_TEN && part % 10 === 0 && value < 10);
}
