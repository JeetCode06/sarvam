/** The kinds of insurance we can check. */
export const POLICY_KINDS = ["life", "health"] as const;
export const PLAN_TYPES = [
  "market_linked",
  "savings",
  "term",
  "health",
] as const;
export const RETURN_TYPES = ["market", "bonus", "guaranteed"] as const;
export const FREQUENCIES = [
  "yearly",
  "half_yearly",
  "quarterly",
  "monthly",
  "once",
] as const;

export type PolicyKind = (typeof POLICY_KINDS)[number];
export type PlanType = (typeof PLAN_TYPES)[number];
export type ReturnType = (typeof RETURN_TYPES)[number];
export type Frequency = (typeof FREQUENCIES)[number];

/** A value and the page of the policy it was read from. */
export interface Term<Value> {
  value: Value;
  page: number;
}

/** What a policy says, as plain values. Our own words describe them. */
export interface PolicyTerms {
  insurer: string;
  planName: string;
  isMadeUp?: boolean;
  planType?: Term<PlanType>;
  returns?: Term<ReturnType>;
  premium?: Term<number>;
  /** Only when the policy prints a different premium for later years. */
  laterPremium?: Term<number>;
  frequency?: Term<Frequency>;
  /** Only in life policies. */
  yearsToPay?: Term<number>;
  lifeCover?: Term<number>;
  yearsLockedIn?: Term<number>;
  /** Only in health policies. */
  sumInsured?: Term<number>;
  /** The first days, when only accidents are covered. */
  daysBeforeCover?: Term<number>;
  /** The wait for an illness the customer already had. */
  monthsForOldIllness?: Term<number>;
  /** The wait for illnesses the policy names, such as cataract. */
  monthsForListedIllness?: Term<number>;
  /** Co-payment, in percent of the bill. */
  shareOfEveryClaim?: Term<number>;
  shareOfSomeClaims?: Term<number>;
  roomRentPerDay?: Term<number>;
  /** The same limit, printed as a percentage of the sum insured. */
  roomRentPercent?: Term<number>;
  deductible?: Term<number>;
}

export function kindOf({ planType, sumInsured }: PolicyTerms): PolicyKind {
  const isHealth = planType ? planType.value === "health" : sumInsured;
  return isHealth ? "health" : "life";
}
