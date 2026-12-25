import { describePolicy } from "@/features/policy/describePolicy";
import type { PolicyTerms } from "@/features/policy/terms";

/** A made-up plan from a made-up insurer, used for the demo and tests. */
export const SURAKSHA_TERMS: PolicyTerms = {
  insurer: "Bharosa Jeevan",
  planName: "Suraksha Plus",
  isMadeUp: true,
  planType: { value: "market_linked", page: 1 },
  premium: { value: 100_000, page: 2 },
  frequency: { value: "yearly", page: 2 },
  yearsToPay: { value: 10, page: 2 },
  lifeCover: { value: 1_000_000, page: 3 },
  returns: { value: "market", page: 4 },
  yearsLockedIn: { value: 5, page: 5 },
};

export const surakshaPlus = describePolicy(SURAKSHA_TERMS);
