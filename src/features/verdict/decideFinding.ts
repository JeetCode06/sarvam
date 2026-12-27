import { checkNumbers } from "./checkNumbers";
import { checkWording, isConfident } from "./checkWording";
import { isPartOfYear } from "./isPartOfYear";
import { isSevenOrSixty } from "./isSevenOrSixty";
import type { AgentPromise, Finding, Judgement, Policy } from "./types";

/**
 * Numbers are compared by code and wording by Prism. When a number verdict and
 * a confident Prism disagree, one of them misread the agent, so we say we are
 * not sure instead of risking a false accusation.
 */
export function decideFinding(
  promise: AgentPromise,
  judgement: Judgement,
  policy: Policy,
): Finding {
  const fromNumbers = checkNumbers(promise, policy);
  if (fromNumbers.verdict === "not_in_paper") {
    return checkWording(judgement, policy);
  }

  const isDisputed =
    isOpposite(fromNumbers, judgement) && isConfident(judgement);
  const isMisread =
    fromNumbers.verdict === "contradicts" &&
    (isSevenOrSixty(promise, fromNumbers.facts) ||
      isPartOfYear(promise, fromNumbers.facts));
  return isDisputed || isMisread
    ? { verdict: "not_sure", facts: [] }
    : fromNumbers;
}

function isOpposite(finding: Finding, judgement: Judgement): boolean {
  const verdicts = new Set([finding.verdict, judgement.verdict]);
  return verdicts.has("matches") && verdicts.has("contradicts");
}
