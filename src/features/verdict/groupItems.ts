import { NO_NUMBERS, type AgentPromise, type SpokenItem } from "./types";

/**
 * The model returns one number per item, so "₹1,00,000 for 10 years" arrives
 * twice. This joins the numbers from one sentence into one promise. Wording
 * stays separate, so a true number cannot hide a false claim beside it.
 */
export function groupItems(items: SpokenItem[]): AgentPromise[] {
  const promises: AgentPromise[] = [];
  const numberPromises = new Map<string, AgentPromise>();

  for (const item of items) {
    const known = isNumber(item) ? numberPromises.get(item.quote) : undefined;
    const promise = known ?? startPromise(item);

    if (isNumber(item)) {
      promise.numbers[item.kind] = item.amount;
      numberPromises.set(item.quote, promise);
    }
    if (known) {
      addMeaning(known, item.meaningInEnglish);
    } else {
      promises.push(promise);
    }
  }

  return promises;
}

type NumberItem = SpokenItem & {
  kind: keyof AgentPromise["numbers"];
  amount: number;
};

function isNumber(item: SpokenItem): item is NumberItem {
  return item.kind !== "wording" && item.amount !== null;
}

function startPromise({ quote, meaningInEnglish }: SpokenItem): AgentPromise {
  return { quote, meaningInEnglish, numbers: { ...NO_NUMBERS } };
}

function addMeaning(promise: AgentPromise, meaning: string): void {
  if (!promise.meaningInEnglish.includes(meaning)) {
    promise.meaningInEnglish += ` ${meaning}`;
  }
}
