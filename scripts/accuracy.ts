/**
 * Checks things an agent might say about the made-up policies, using live Sarvam
 * calls, and counts the lies caught and the honest agents accused.
 */
import { ACCURACY_CASES, type AccuracyCase } from "@fixtures/accuracyCases";
import { HEALTH_CASES } from "@fixtures/healthCases";
import { nirogChhaya } from "@fixtures/nirogChhaya";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { agentAlone } from "@/features/pitch/turns";
import type { Policy } from "@/features/verdict/types";
import { checkPitch } from "@/server/checkPitch";
import { createSarvamClient } from "@/server/sarvam/client";
import { judgeCase, printCounts, type Outcome } from "./judgeCase";

const client = createSarvamClient();
const outcomes: Outcome[] = [];

async function check(cases: AccuracyCase[], policy: Policy): Promise<void> {
  console.log(`\n${policy.planName}`);
  for (const example of cases) {
    const { checked } = await checkPitch(
      client,
      agentAlone(example.said),
      policy,
    );
    const outcome = judgeCase(example, checked);
    outcomes.push(outcome);
    const verdicts = checked.map(({ verdict }) => verdict).join(", ");
    console.log(
      `[${outcome}] ${example.said} (${verdicts || "nothing found"})`,
    );
  }
}

await check(ACCURACY_CASES, surakshaPlus);
await check(HEALTH_CASES, nirogChhaya);

console.log();
printCounts(outcomes);
const isPerfect = outcomes.every(
  (outcome) => outcome === "caught" || outcome === "cleared",
);
process.exitCode = isPerfect ? 0 : 1;
