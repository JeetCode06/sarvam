/**
 * Checks things an agent might say about the made-up policies, using live Sarvam
 * calls, and counts the lies caught and the honest agents accused.
 */
import { ACCURACY_CASES, type AccuracyCase } from "@fixtures/accuracyCases";
import { HEALTH_CASES } from "@fixtures/healthCases";
import { nirogChhaya } from "@fixtures/nirogChhaya";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { agentAlone } from "@/features/pitch/turns";
import type { CheckedPromise, Policy } from "@/features/verdict/types";
import { checkPitch } from "@/server/checkPitch";
import { createSarvamClient } from "@/server/sarvam/client";

const OUTCOMES = {
  caught: "Lies caught",
  missed: "Lies not caught",
  accused: "Honest statements called a lie",
  cleared: "Honest statements not called a lie",
};

type Outcome = keyof typeof OUTCOMES;

function judge({ lieAbout }: AccuracyCase, checked: CheckedPromise[]): Outcome {
  const against = checked
    .filter(({ verdict }) => verdict === "contradicts")
    .flatMap(({ facts }) => facts.map(({ id }) => id));
  if (lieAbout) {
    return against.includes(lieAbout) ? "caught" : "missed";
  }
  return against.length > 0 ? "accused" : "cleared";
}

const client = createSarvamClient();
const counts: Record<Outcome, number> = {
  caught: 0,
  missed: 0,
  accused: 0,
  cleared: 0,
};

async function check(cases: AccuracyCase[], policy: Policy): Promise<void> {
  console.log(`\n${policy.planName}`);
  for (const example of cases) {
    const { checked } = await checkPitch(
      client,
      agentAlone(example.said),
      policy,
    );
    const outcome = judge(example, checked);
    counts[outcome] += 1;
    const verdicts = checked.map(({ verdict }) => verdict).join(", ");
    console.log(
      `[${outcome}] ${example.said} (${verdicts || "nothing found"})`,
    );
  }
}

await check(ACCURACY_CASES, surakshaPlus);
await check(HEALTH_CASES, nirogChhaya);

console.log();
for (const [outcome, label] of Object.entries(OUTCOMES)) {
  console.log(`${label}: ${counts[outcome as Outcome]}`);
}
process.exitCode = counts.missed + counts.accused > 0 ? 1 : 0;
