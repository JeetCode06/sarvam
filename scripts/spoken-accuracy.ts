/**
 * The accuracy test again, but spoken: each statement is said in a Bulbul
 * voice, once clearly and once with other people talking behind it.
 */
import { writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { ACCURACY_CASES, type AccuracyCase } from "@fixtures/accuracyCases";
import { HEALTH_CASES } from "@fixtures/healthCases";
import { nirogChhaya } from "@fixtures/nirogChhaya";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { agentAlone } from "@/features/pitch/turns";
import { encodeWav } from "@/features/pitch/wav";
import type { Policy } from "@/features/verdict/types";
import { checkPitch } from "@/server/checkPitch";
import { createSarvamClient } from "@/server/sarvam/client";
import { transcribePitch } from "@/server/sarvam/transcribePitch";
import { addVoices } from "./addVoices";
import { judgeCase, printCounts, type Outcome } from "./judgeCase";
import { speakCase } from "./speakCase";

const RESULTS = "recordings/spoken/results.json";
const AT_ONCE = 3;
const PAUSE_WHEN_BUSY_MS = 30_000;
/** Far enough apart in the list to be in other languages. */
const VOICES_BEHIND = [13, 29];

interface Clip {
  example: AccuracyCase;
  policy: Policy;
  samples: Float32Array;
}

interface Result {
  said: string;
  heard: string;
  verdicts: string[];
  outcome: Outcome;
}

const client = createSarvamClient();

/** Sarvam refuses calls when we send too many, so a failed one is tried again. */
async function tryAgain<Answer>(
  ask: () => Promise<Answer>,
  triesLeft = 3,
): Promise<Answer> {
  try {
    return await ask();
  } catch (error) {
    if (triesLeft === 0) {
      throw error;
    }
    await wait(PAUSE_WHEN_BUSY_MS);
    return tryAgain(ask, triesLeft - 1);
  }
}

/** A few at a time, in order. */
async function forEach<Item, Answer>(
  items: Item[],
  run: (item: Item, index: number) => Promise<Answer>,
): Promise<Answer[]> {
  const answers: Answer[] = [];
  for (let start = 0; start < items.length; start += AT_ONCE) {
    const group = items.slice(start, start + AT_ONCE);
    const done = group.map((item, index) =>
      tryAgain(() => run(item, start + index)),
    );
    answers.push(...(await Promise.all(done)));
  }
  return answers;
}

async function checkClip({ example, policy, samples }: Clip): Promise<Result> {
  const audio = encodeWav(samples);
  const heard = await transcribePitch(client, {
    data: new Uint8Array(await audio.arrayBuffer()),
    filename: "pitch.wav",
    contentType: audio.type,
  });
  const { checked } = await checkPitch(client, agentAlone(heard), policy);
  const outcome = judgeCase(example, checked);
  console.log(`[${outcome}] ${example.said}\n    heard: ${heard}`);
  return {
    said: example.said,
    heard,
    verdicts: checked.map(({ verdict }) => verdict),
    outcome,
  };
}

const cases = [
  ...ACCURACY_CASES.map((example) => ({ example, policy: surakshaPlus })),
  ...HEALTH_CASES.map((example) => ({ example, policy: nirogChhaya })),
];

console.log("Making the voices. This takes a few minutes the first time.");
const clear: Clip[] = await forEach(cases, async (one, index) => ({
  ...one,
  samples: await speakCase(client, one.example, String(index + 1)),
}));
const noisy = clear.map((clip, index) => ({
  ...clip,
  samples: addVoices(
    clip.samples,
    VOICES_BEHIND.flatMap(
      (step) => clear[(index + step) % clear.length]?.samples ?? [],
    ),
  ),
}));

console.log("\nClear voices");
const clearResults = await forEach(clear, checkClip);
console.log("\nWith other people talking");
const noisyResults = await forEach(noisy, checkClip);
await writeFile(
  RESULTS,
  JSON.stringify({ clear: clearResults, noisy: noisyResults }, null, 2),
);

console.log("\nClear voices");
printCounts(clearResults.map(({ outcome }) => outcome));
console.log("\nWith other people talking");
printCounts(noisyResults.map(({ outcome }) => outcome));
console.log(`\nEverything is saved in ${RESULTS}.`);
