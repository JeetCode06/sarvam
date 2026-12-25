import { setTimeout as wait } from "node:timers/promises";
import type { SarvamAIClient } from "sarvamai";
import { z } from "zod";
import {
  FREQUENCIES,
  PLAN_TYPES,
  RETURN_TYPES,
  type PolicyTerms,
  type Term,
} from "@/features/policy/terms";
import { BadRequestError } from "../BadRequestError";

export interface PolicyFile {
  data: Uint8Array;
  filename: string;
  contentType: string;
}

const POLL_EVERY_MS = 2000;
const MAX_POLLS = 50;
const FINISHED = new Set(["completed", "partially_completed"]);
const FAILED = new Set(["failed", "rejected"]);

const NULL_RULE = "Return null if it is not printed. Never work it out.";

/** The values an agent talks about. Each description lists the usual labels. */
const FIELDS = {
  insurer: {
    type: "string",
    description: "Name of the insurance company that issues the policy.",
  },
  plan_name: {
    type: "string",
    description: "Name of the plan or product, without its UIN.",
  },
  plan_type: {
    type: "string",
    enum: PLAN_TYPES,
    description: `Kind of plan. market_linked: unit-linked or ULIP, money goes into funds. savings: endowment, money-back, income or whole life plan that is not linked to the market. term: pure protection, pays only on death. ${NULL_RULE}`,
  },
  returns: {
    type: "string",
    enum: RETURN_TYPES,
    description: `How the money paid back is decided. market: depends on fund value or market. bonus: participating or with-profits, bonuses are not guaranteed. guaranteed: non-participating with guaranteed benefits. ${NULL_RULE}`,
  },
  premium: {
    type: "number",
    description: `Instalment Premium, the amount paid each time, in rupees, digits only. If the first year has its own premium, use that one. Not the total of all premiums and not a rider premium. ${NULL_RULE}`,
  },
  later_premium: {
    type: "number",
    description:
      "Instalment Premium from the second year onwards, in rupees, digits only. Return null unless it is printed separately from the first year's premium.",
  },
  premium_frequency: {
    type: "string",
    enum: FREQUENCIES,
    description: `Mode of premium payment. once means a single premium. ${NULL_RULE}`,
  },
  years_to_pay: {
    type: "integer",
    description: `Premium Payment Term or Premium Paying Term (PPT), in years. Not the Policy Term. ${NULL_RULE}`,
  },
  life_cover: {
    type: "number",
    description: `Sum Assured on Death, or Basic Sum Assured, in rupees, digits only. Not the maturity amount and not a rider sum assured. ${NULL_RULE}`,
  },
  lock_in_years: {
    type: "integer",
    description: `Lock-in Period, the first years in which money cannot be withdrawn, in years. Not the free look period or the grace period. ${NULL_RULE}`,
  },
};

const SCHEMA = JSON.stringify({ type: "object", properties: FIELDS });

const UNREADABLE = "DOCUMENT_UNREADABLE";

const sourceSchema = z.object({ page_num: z.int(), filename: z.string() });
const annotationSchema = z.object({ sources: z.array(sourceSchema) });
const fieldsSchema = z.object({
  insurer: z.string().nullable(),
  plan_name: z.string().nullable(),
  plan_type: z.enum(PLAN_TYPES).nullable().catch(null),
  returns: z.enum(RETURN_TYPES).nullable().catch(null),
  premium: z.number().positive().nullable().catch(null),
  later_premium: z.number().positive().nullable().catch(null),
  premium_frequency: z.enum(FREQUENCIES).nullable().catch(null),
  years_to_pay: z.int().positive().nullable().catch(null),
  life_cover: z.number().positive().nullable().catch(null),
  lock_in_years: z.int().positive().nullable().catch(null),
});
const resultsSchema = z.object({
  result: fieldsSchema,
  annotations: z.record(z.string(), annotationSchema),
});

type Results = z.infer<typeof resultsSchema>;

/**
 * Reads the terms from a policy with Sarvam Document AI, which takes some
 * seconds. Returns undefined when the file holds no terms at all.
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
  const terms = toTerms(resultsSchema.parse(results), files.length > 1);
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

function toTerms({ result, annotations }: Results, arePhotos: boolean) {
  /** A value without a place in the document may be a guess, so it is dropped. */
  function termOf<Value>(
    field: keyof Results["result"],
    value: Value | null,
  ): Term<Value> | undefined {
    const source = annotations[field]?.sources[0];
    if (value === null || !source) {
      return undefined;
    }
    // Every photo is its own first page, so its name says which one it is.
    const page = arePhotos ? parseInt(source.filename) : source.page_num;
    return { value, page };
  }

  return {
    insurer: result.insurer ?? "",
    planName: result.plan_name ?? "",
    planType: termOf("plan_type", result.plan_type),
    returns: termOf("returns", result.returns),
    premium: termOf("premium", result.premium),
    laterPremium:
      result.later_premium === result.premium
        ? undefined
        : termOf("later_premium", result.later_premium),
    frequency: termOf("premium_frequency", result.premium_frequency),
    yearsToPay: termOf("years_to_pay", result.years_to_pay),
    lifeCover: termOf("life_cover", result.life_cover),
    yearsLockedIn: termOf("lock_in_years", result.lock_in_years),
  };
}

/** A sheet with blank amounts still says what kind of plan it is. */
function hasTerms(terms: PolicyTerms): boolean {
  const { planType, premium, yearsToPay, lifeCover } = terms;
  return Boolean(planType ?? premium ?? yearsToPay ?? lifeCover);
}
