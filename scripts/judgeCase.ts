import type { AccuracyCase } from "@fixtures/accuracyCases";
import type { CheckedPromise } from "@/features/verdict/types";

export const OUTCOMES = {
  caught: "Lies caught",
  missed: "Lies not caught",
  accused: "Honest statements called a lie",
  cleared: "Honest statements not called a lie",
};

export type Outcome = keyof typeof OUTCOMES;

/** A lie counts as caught only when the right policy line is behind it. */
export function judgeCase(
  { lieAbout }: AccuracyCase,
  checked: CheckedPromise[],
): Outcome {
  const against = checked
    .filter(({ verdict }) => verdict === "contradicts")
    .flatMap(({ facts }) => facts.map(({ id }) => id));
  if (lieAbout) {
    return against.includes(lieAbout) ? "caught" : "missed";
  }
  return against.length > 0 ? "accused" : "cleared";
}

/** Prints how often each outcome came up. */
export function printCounts(outcomes: Outcome[]): void {
  for (const [outcome, label] of Object.entries(OUTCOMES)) {
    const count = outcomes.filter((other) => other === outcome).length;
    console.log(`${label}: ${count}`);
  }
}
