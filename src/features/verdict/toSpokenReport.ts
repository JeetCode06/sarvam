import type { SpokenReport } from "@/features/voice/writeScript";
import { findUnmentioned } from "./findUnmentioned";
import type { CheckedPromise, Policy, PolicyFact } from "./types";

const idsOf = (facts: PolicyFact[]) => facts.map(({ id }) => id);

/** Keeps only what the voice needs from the full result. */
export function toSpokenReport(
  checked: CheckedPromise[],
  policy: Policy,
): SpokenReport {
  return {
    findings: checked.map(({ verdict, promise, facts }) => ({
      verdict,
      meaningInEnglish: promise.meaningInEnglish,
      factIds: idsOf(facts),
    })),
    unmentionedIds: idsOf(findUnmentioned(checked, policy)),
  };
}
