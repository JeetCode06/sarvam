import type { CheckedPromise, PolicyFact } from "@/features/verdict/types";

/** Each policy line that disagrees with the agent, once. */
export function findAgainst(checked: CheckedPromise[]): PolicyFact[] {
  const facts = checked
    .filter(({ verdict }) => verdict === "contradicts")
    .flatMap((promise) => promise.facts);
  return [...new Map(facts.map((fact) => [fact.id, fact])).values()];
}
