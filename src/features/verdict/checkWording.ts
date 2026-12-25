import type { Finding, Judgement, Policy } from "./types";

/** Below this, Sarvam's docs advise handing the answer to a person. */
const MIN_PROBABILITY = 0.9;

export function isConfident({ probability }: Judgement): boolean {
  return probability >= MIN_PROBABILITY;
}

export function checkWording(judgement: Judgement, policy: Policy): Finding {
  if (!isConfident(judgement)) {
    return { verdict: "not_sure" };
  }
  if (judgement.verdict === "not_in_paper") {
    return { verdict: "not_in_paper" };
  }

  // A verdict we cannot back with a line from the policy is not worth showing.
  const fact = policy.facts.find(({ id }) => id === judgement.factId);
  return fact ? { verdict: judgement.verdict, fact } : { verdict: "not_sure" };
}
