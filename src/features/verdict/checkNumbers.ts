import type { AgentPromise, Finding, Policy } from "./types";

/** Compares every number the agent gave with the same number in the policy. */
export function checkNumbers(promise: AgentPromise, policy: Policy): Finding {
  const comparisons = policy.facts.flatMap((fact) => {
    const promised = fact.number && promise.numbers[fact.number.name];
    return typeof promised === "number"
      ? [{ fact, isEqual: promised === fact.number?.value }]
      : [];
  });

  const mismatch = comparisons.find(({ isEqual }) => !isEqual);
  if (mismatch) {
    return { verdict: "contradicts", fact: mismatch.fact };
  }

  const [match] = comparisons;
  return match
    ? { verdict: "matches", fact: match.fact }
    : { verdict: "not_in_paper" };
}
