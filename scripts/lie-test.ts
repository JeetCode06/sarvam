/**
 * Runs real recordings through the whole check, using live Sarvam calls.
 * Put pitch-lies and pitch-honest in the recordings folder first.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, parse } from "node:path";
import { SarvamAIError } from "sarvamai";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { agentAlone } from "@/features/pitch/turns";
import type {
  AgentPromise,
  CheckedPromise,
  PitchReport,
} from "@/features/verdict/types";
import { checkPitch } from "@/server/checkPitch";
import { createSarvamClient } from "@/server/sarvam/client";
import { transcribePitch } from "@/server/sarvam/transcribePitch";
import { describeSarvamError } from "@/shared/describeSarvamError";

const FOLDER = "recordings";

/** The policy facts each recording contradicts. */
const EXPECTED_LIES: Record<string, string[]> = {
  "pitch-lies": ["years_to_pay", "returns"],
  "pitch-honest": [],
};

const client = createSarvamClient();

async function findRecording(name: string): Promise<string> {
  const files = await readdir(FOLDER).catch(() => []);
  const file = files.find((candidate) => parse(candidate).name === name);
  if (!file) {
    throw new Error(`No recording called ${name} in the ${FOLDER} folder.`);
  }
  return file;
}

function describeNumbers({ numbers }: AgentPromise): string {
  const stated = Object.entries(numbers).filter(([, value]) => value !== null);
  return stated.map(([name, value]) => `${name} ${value}`).join(", ") || "none";
}

function printChecked(checked: CheckedPromise[]): void {
  for (const { promise, verdict, facts, judgement } of checked) {
    console.log(`\n  [${verdict}] "${promise.quote}"`);
    console.log(`    Means: ${promise.meaningInEnglish}`);
    console.log(`    Numbers: ${describeNumbers(promise)}`);
    console.log(
      `    Prism: ${judgement.verdict} at ${judgement.probability.toFixed(2)}, line ${judgement.factId ?? "none"}`,
    );
    for (const fact of facts) {
      console.log(`    Paper, page ${fact.page}: ${fact.line}`);
    }
  }
}

function printReport({ checked, inventedQuotes }: PitchReport): void {
  printChecked(checked);
  for (const quote of inventedQuotes) {
    console.log(`\n  [ignored, never said] "${quote}"`);
  }
  if (checked.length + inventedQuotes.length === 0) {
    console.log("\n  The model found no promises.");
  }
}

async function saveReport(name: string, report: object): Promise<void> {
  const path = join(FOLDER, `${name}.report.json`);
  await writeFile(path, JSON.stringify(report, null, 2));
}

function isCorrect(checked: CheckedPromise[], expected: string[]) {
  const caught = new Set(
    checked
      .filter(({ verdict }) => verdict === "contradicts")
      .flatMap(({ facts }) => facts.map(({ id }) => id)),
  );
  const foundEveryLie = expected.every((factId) => caught.has(factId));
  const accusedAnHonestAgent = expected.length === 0 && caught.size > 0;
  return foundEveryLie && !accusedAnHonestAgent;
}

async function testRecording(
  name: string,
  expected: string[],
): Promise<boolean> {
  console.log(`\n=== ${name} ===`);
  const filename = await findRecording(name);
  const data = await readFile(join(FOLDER, filename));

  const transcript = await transcribePitch(client, { data, filename });
  console.log(`  Heard: ${transcript}`);

  const report = await checkPitch(client, agentAlone(transcript), surakshaPlus);
  printReport(report);
  await saveReport(name, { transcript, ...report });

  const passed =
    report.checked.length > 0 && isCorrect(report.checked, expected);
  console.log(`\n  ${passed ? "PASS" : "FAIL"}`);
  return passed;
}

function explain(error: unknown): string {
  return error instanceof SarvamAIError
    ? `${describeSarvamError(error)}\n  Details: ${error.message}`
    : String(error);
}

async function main(): Promise<void> {
  let allPassed = true;
  for (const [name, expected] of Object.entries(EXPECTED_LIES)) {
    try {
      allPassed = (await testRecording(name, expected)) && allPassed;
    } catch (error) {
      allPassed = false;
      console.error(`  ${explain(error)}`);
    }
  }
  process.exitCode = allPassed ? 0 : 1;
}

await main();
