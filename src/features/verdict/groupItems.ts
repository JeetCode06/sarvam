import { NO_NUMBERS, type AgentPromise, type SpokenItem } from "./types";

/**
 * The model returns one number per item, so "₹1,00,000 for 10 years" arrives
 * twice. This joins the numbers from one sentence into one promise. Wording
 * stays separate, so a true number cannot hide a false claim beside it.
 */
export function groupItems(items: SpokenItem[]): AgentPromise[] {
  const promises: AgentPromise[] = [];
  const numbersByQuote = new Map<string, AgentPromise["numbers"]>();

  for (const { quote, meaningInEnglish, kind, amount } of items) {
    const isNumber = kind !== "wording" && amount !== null;
    const known = isNumber ? numbersByQuote.get(quote) : undefined;
    const numbers = known ?? { ...NO_NUMBERS };

    if (isNumber) {
      numbers[kind] = amount;
      numbersByQuote.set(quote, numbers);
    }
    if (!known) {
      promises.push({ quote, meaningInEnglish, numbers });
    }
  }

  return promises;
}
