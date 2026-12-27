import { setTimeout as wait } from "node:timers/promises";
import type { SarvamAIClient } from "sarvamai";
import type { PolicyTerms } from "@/features/policy/terms";
import { BadRequestError } from "../BadRequestError";
import { OTHER_PLAN, resultsSchema, SCHEMA } from "./policyFields";
import { toTerms } from "./toTerms";

export interface PolicyFile {
  data: Uint8Array;
  filename: string;
  contentType: string;
}

const POLL_EVERY_MS = 2000;
const MAX_POLLS = 50;
const FINISHED = new Set(["completed", "partially_completed"]);
const FAILED = new Set(["failed", "rejected"]);

const UNREADABLE = "DOCUMENT_UNREADABLE";

/**
 * Reads the terms from a policy with Sarvam Document AI, which takes some
 * seconds. Returns undefined when the file is not a life or health policy.
 */
export async function readPolicy(
  client: Pick<SarvamAIClient, "docAi">,
  files: PolicyFile[],
): Promise<PolicyTerms | undefined> {
  const { job_id } = await client.docAi.extract({
    file: files,
    schema: SCHEMA,
    output_format: "json",
    mode: "basic",
  });
  await waitUntilDone(client, job_id);

  const results = await client.docAi.getResults(job_id, { format: "json" });
  const read = resultsSchema.parse(results);
  if (read.result.plan_type === OTHER_PLAN) {
    return undefined;
  }
  const terms = toTerms(read, files.length > 1);
  return hasTerms(terms) ? terms : undefined;
}

async function waitUntilDone(
  client: Pick<SarvamAIClient, "docAi">,
  jobId: string,
): Promise<void> {
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    const { status, error } = await client.docAi.getStatus(jobId);
    if (FINISHED.has(status)) {
      return;
    }
    if (error?.code === UNREADABLE) {
      throw new BadRequestError("Sarvam could not read this file.");
    }
    if (FAILED.has(status)) {
      throw new Error(`Document AI ${status}: ${error?.code}`);
    }
    await wait(POLL_EVERY_MS);
  }
  throw new Error("Document AI took too long.");
}

/** A sheet with blank amounts still says what kind of plan it is. */
function hasTerms(terms: PolicyTerms): boolean {
  const { planType, premium, yearsToPay, lifeCover, sumInsured } = terms;
  return Boolean(planType ?? premium ?? yearsToPay ?? lifeCover ?? sumInsured);
}
