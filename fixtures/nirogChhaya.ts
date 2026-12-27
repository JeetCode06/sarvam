import { describePolicy } from "@/features/policy/describePolicy";
import type { PolicyTerms } from "@/features/policy/terms";

/** A made-up health plan from a made-up insurer, used for the demo and tests. */
export const NIROG_TERMS: PolicyTerms = {
  insurer: "Bharosa Swasthya",
  planName: "Nirog Chhaya",
  isMadeUp: true,
  planType: { value: "health", page: 1 },
  premium: { value: 18_500, page: 2 },
  frequency: { value: "yearly", page: 2 },
  sumInsured: { value: 500_000, page: 2 },
  daysBeforeCover: { value: 30, page: 3 },
  monthsForOldIllness: { value: 36, page: 3 },
  monthsForListedIllness: { value: 24, page: 3 },
  shareOfEveryClaim: { value: 20, page: 4 },
  roomRentPercent: { value: 1, page: 4 },
};

export const nirogChhaya = describePolicy(NIROG_TERMS);
