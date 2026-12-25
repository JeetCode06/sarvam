import type { AgentPromise, Finding, Policy } from "./types";

/** Compares every number the agent gave with the same number in the policy. */
export function checkNumbers(promise: AgentPromise, policy: Policy): Finding {
  const stated = policy.facts.flatMap((fact) => {
    const promised = fact.number && promise.numbers[fact.number.name];
    return typeof promised === "number"
      ? [{ fact, isEqual: promised === fact.number?.value }]
      : [];
  });
  if (stated.length === 0) {
    return { verdict: "not_in_paper", facts: [] };
  }

  const wrong = stated.filter(({ isEqual }) => !isEqual);
  const [verdict, shown] =
    wrong.length > 0
      ? (["contradicts", wrong] as const)
      : (["matches", stated] as const);
  return { verdict, facts: shown.map(({ fact }) => fact) };
}
