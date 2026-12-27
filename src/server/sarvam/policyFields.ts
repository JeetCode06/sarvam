import { z } from "zod";
import { FREQUENCIES, PLAN_TYPES, RETURN_TYPES } from "@/features/policy/terms";

const NULL_RULE = "Return null if it is not printed. Never work it out.";
/** Car, travel, home and so on. We have no words for these. */
export const OTHER_PLAN = "other";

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
    enum: [...PLAN_TYPES, OTHER_PLAN],
    description: `Kind of plan. market_linked: unit-linked or ULIP, money goes into funds. savings: endowment, money-back, income or whole life plan that is not linked to the market. term: pure protection, pays only on death. health: pays for hospital or medical treatment. other: any other insurance, such as car, travel, home or accident. ${NULL_RULE}`,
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
  sum_insured: {
    type: "number",
    description: `Health insurance only. Sum Insured, the most the insurer pays for treatment, in rupees, digits only. Not a sub-limit, bonus or optional cover. ${NULL_RULE}`,
  },
  initial_waiting_days: {
    type: "integer",
    description: `Health insurance only. Initial Waiting Period for all illnesses, in days. Not the free look period or the grace period. ${NULL_RULE}`,
  },
  pre_existing_waiting_months: {
    type: "integer",
    description: `Health insurance only. Waiting period for Pre-Existing Diseases (PED), in months. If it is printed in years, 1 year is 12 months. ${NULL_RULE}`,
  },
  specific_waiting_months: {
    type: "integer",
    description: `Health insurance only. Waiting period for specific or listed diseases and procedures, in months. If several are printed, the longest. If it is printed in years, 1 year is 12 months. ${NULL_RULE}`,
  },
  co_payment_every_claim: {
    type: "number",
    description: `Health insurance only. Co-payment that applies to every claim, in percent. ${NULL_RULE}`,
  },
  co_payment_some_claims: {
    type: "number",
    description: `Health insurance only. Co-payment that applies only in some cases, such as above a certain age, in some cities or outside the network, in percent. ${NULL_RULE}`,
  },
  room_rent_per_day: {
    type: "number",
    description: `Health insurance only. Limit on normal room rent per day in rupees, digits only. If a percentage is printed with a maximum in rupees, the maximum. Not the ICU limit. ${NULL_RULE}`,
  },
  room_rent_percent: {
    type: "number",
    description: `Health insurance only. Limit on normal room rent per day when it is printed as a percentage of the sum insured. Not the ICU limit. ${NULL_RULE}`,
  },
  deductible: {
    type: "number",
    description: `Health insurance only. Deductible that applies to the policy, in rupees, digits only. ${NULL_RULE}`,
  },
};

export const SCHEMA = JSON.stringify({ type: "object", properties: FIELDS });

const sourceSchema = z.object({ page_num: z.int(), filename: z.string() });
const annotationSchema = z.object({ sources: z.array(sourceSchema) });
const amountSchema = z.number().positive().nullable().catch(null);
const countSchema = z.int().positive().nullable().catch(null);
const percentSchema = z.number().positive().max(100).nullable().catch(null);
const fieldsSchema = z.object({
  insurer: z.string().nullable(),
  plan_name: z.string().nullable(),
  plan_type: z
    .enum([...PLAN_TYPES, OTHER_PLAN])
    .nullable()
    .catch(null),
  returns: z.enum(RETURN_TYPES).nullable().catch(null),
  premium: amountSchema,
  later_premium: amountSchema,
  premium_frequency: z.enum(FREQUENCIES).nullable().catch(null),
  years_to_pay: countSchema,
  life_cover: amountSchema,
  lock_in_years: countSchema,
  sum_insured: amountSchema,
  initial_waiting_days: countSchema,
  pre_existing_waiting_months: countSchema,
  specific_waiting_months: countSchema,
  co_payment_every_claim: percentSchema,
  co_payment_some_claims: percentSchema,
  room_rent_per_day: amountSchema,
  room_rent_percent: percentSchema,
  deductible: amountSchema,
});
export const resultsSchema = z.object({
  result: fieldsSchema,
  annotations: z.record(z.string(), annotationSchema),
});

export type Results = z.infer<typeof resultsSchema>;
