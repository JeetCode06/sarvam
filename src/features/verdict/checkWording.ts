import type { Finding, Judgement, Policy } from "./types";

/** Below this, Sarvam's docs advise handing the answer to a person. */
const MIN_PROBABILITY = 0.9;

export function isConfident({ probability }: Judgement): boolean {
  return probability >= MIN_PROBABILITY;
}

export function checkWording(judgement: Judgement, policy: Policy): Finding {
  const fact = policy.facts.find(({ id }) => id === judgement.factId);
  const needsDetails = fact?.isPartial && judgement.verdict !== "matches";
  if (!isConfident(judgement) || needsDetails) {
    return { verdict: "not_sure", facts: [] };
  }
  if (judgement.verdict === "not_in_paper") {
    return { verdict: "not_in_paper", facts: [] };
  }

  // A verdict we cannot back with a line from the policy is not worth showing.
  return fact
    ? { verdict: judgement.verdict, facts: [fact] }
    : { verdict: "not_sure", facts: [] };
}
