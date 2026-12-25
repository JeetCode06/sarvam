export const PLAN_TYPES = ["market_linked", "savings", "term"] as const;
export const RETURN_TYPES = ["market", "bonus", "guaranteed"] as const;
export const FREQUENCIES = [
  "yearly",
  "half_yearly",
  "quarterly",
  "monthly",
  "once",
] as const;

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
  yearsToPay?: Term<number>;
  lifeCover?: Term<number>;
  yearsLockedIn?: Term<number>;
}
