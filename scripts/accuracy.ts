/**
 * Checks things an agent might say about the made-up policy, using live Sarvam
 * calls, and counts the lies caught and the honest agents accused.
 */
import { ACCURACY_CASES, type AccuracyCase } from "@fixtures/accuracyCases";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { agentAlone } from "@/features/pitch/turns";
import type { CheckedPromise } from "@/features/verdict/types";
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

for (const example of ACCURACY_CASES) {
  const { checked } = await checkPitch(
    client,
    agentAlone(example.said),
    surakshaPlus,
  );
  const outcome = judge(example, checked);
  counts[outcome] += 1;
  const verdicts = checked.map(({ verdict }) => verdict).join(", ");
  console.log(`[${outcome}] ${example.said} (${verdicts || "nothing found"})`);
}

console.log();
for (const [outcome, label] of Object.entries(OUTCOMES)) {
  console.log(`${label}: ${counts[outcome as Outcome]}`);
}
process.exitCode = counts.missed + counts.accused > 0 ? 1 : 0;
