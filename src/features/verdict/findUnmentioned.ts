import type { CheckedPromise, Policy, PolicyFact } from "./types";

/** Policy lines the agent left out, such as a lock-in nobody spoke about. */
export function findUnmentioned(
  checked: CheckedPromise[],
  policy: Policy,
): PolicyFact[] {
  return policy.facts.filter(
    (fact) => !checked.some((promise) => isAbout(promise, fact)),
  );
}

function isAbout(
  { promise, judgement, facts }: CheckedPromise,
  { id, number }: PolicyFact,
): boolean {
  const statedTheNumber =
    number !== undefined && promise.numbers[number.name] !== null;
  return (
    statedTheNumber ||
    judgement.factId === id ||
    facts.some((fact) => fact.id === id)
  );
}
