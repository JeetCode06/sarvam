import type { PolicyTerms, Term } from "@/features/policy/terms";
import { OTHER_PLAN, type Results } from "./policyFields";

type Fields = Results["result"];
type FindTerm = <Value>(
  field: keyof Fields,
  value: Value | null,
) => Term<Value> | undefined;

/** Pairs every value with the page it was read from. */
export function toTerms(
  { result, annotations }: Results,
  arePhotos: boolean,
): PolicyTerms {
  /** A value without a place in the document may be a guess, so it is dropped. */
  const termOf: FindTerm = (field, value) => {
    const source = annotations[field]?.sources[0];
    if (value === null || !source) {
      return undefined;
    }
    // Every photo is its own first page, so its name says which one it is.
    const page = arePhotos ? parseInt(source.filename) : source.page_num;
    return { value, page };
  };
  const planType = result.plan_type === OTHER_PLAN ? null : result.plan_type;

  return {
    insurer: result.insurer ?? "",
    planName: result.plan_name ?? "",
    planType: termOf("plan_type", planType),
    premium: termOf("premium", result.premium),
    laterPremium:
      result.later_premium === result.premium
        ? undefined
        : termOf("later_premium", result.later_premium),
    frequency: termOf("premium_frequency", result.premium_frequency),
    ...lifeTerms(result, termOf),
    ...healthTerms(result, termOf),
  };
}

const lifeTerms = (result: Fields, termOf: FindTerm) => ({
  returns: termOf("returns", result.returns),
  yearsToPay: termOf("years_to_pay", result.years_to_pay),
  lifeCover: termOf("life_cover", result.life_cover),
  yearsLockedIn: termOf("lock_in_years", result.lock_in_years),
});

const healthTerms = (result: Fields, termOf: FindTerm) => ({
  sumInsured: termOf("sum_insured", result.sum_insured),
  daysBeforeCover: termOf("initial_waiting_days", result.initial_waiting_days),
  monthsForOldIllness: termOf(
    "pre_existing_waiting_months",
    result.pre_existing_waiting_months,
  ),
  monthsForListedIllness: termOf(
    "specific_waiting_months",
    result.specific_waiting_months,
  ),
  shareOfEveryClaim: termOf(
    "co_payment_every_claim",
    result.co_payment_every_claim,
  ),
  shareOfSomeClaims: termOf(
    "co_payment_some_claims",
    result.co_payment_some_claims,
  ),
  roomRentPerDay: termOf("room_rent_per_day", result.room_rent_per_day),
  roomRentPercent: termOf("room_rent_percent", result.room_rent_percent),
  deductible: termOf("deductible", result.deductible),
});
