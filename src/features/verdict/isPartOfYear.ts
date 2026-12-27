import type { AgentPromise, PolicyFact } from "./types";

const PART_OF_YEAR =
  /\b(?:daily|weekly|monthly|quarterly|half-yearly|(?:per|a|every|each) (?:day|week|month|quarter|half-year|(?:three|six|3|6) months))\b/i;

/**
 * An agent may name the monthly amount of a yearly premium. Neither is wrong,
 * and the two cannot be compared. True when the premium is the only mismatch.
 */
export function isPartOfYear(
  { meaningInEnglish }: AgentPromise,
  wrong: PolicyFact[],
): boolean {
  return (
    wrong.every(({ number }) => number?.name === "rupeesPerPayment") &&
    PART_OF_YEAR.test(meaningInEnglish)
  );
}
