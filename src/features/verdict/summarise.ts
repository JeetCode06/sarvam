import type { ResultText } from "@/features/language/text/ResultText";
import type { Finding } from "./types";

/** One sentence about the whole pitch. It speaks of the paper, not the agent. */
export function summarise(
  findings: Pick<Finding, "verdict">[],
  text: ResultText,
): string {
  const total = findings.length;
  const count = findings.filter(
    ({ verdict }) => verdict === "contradicts",
  ).length;

  if (total === 0) {
    return text.noPromises;
  }
  if (count === 0) {
    return text.nothingAgainst;
  }
  return total === 1 ? text.onlyOneAgainst : text.against(count, total);
}
