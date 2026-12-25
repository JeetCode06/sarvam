import type { Finding } from "./types";

/** One sentence about the whole pitch. It speaks of the paper, not the agent. */
export function summarise(findings: Pick<Finding, "verdict">[]): string {
  const total = findings.length;
  const against = findings.filter(
    ({ verdict }) => verdict === "contradicts",
  ).length;

  if (total === 0) {
    return "We heard no promises about the policy.";
  }
  if (against === 0) {
    return "The paper does not disagree with anything we heard.";
  }
  if (total === 1) {
    return "The paper disagrees with the one promise we heard.";
  }
  return `The paper disagrees with ${against} of ${total} promises.`;
}
