import type { Frequency, PolicyTerms } from "./terms";
import type { PolicyFact } from "@/features/verdict/types";
import { fill, writeFact } from "./writeFact";

const PAYMENTS_A_YEAR: Partial<Record<Frequency, number>> = {
  yearly: 1,
  half_yearly: 2,
  quarterly: 4,
  monthly: 12,
};

/**
 * What all the premiums add up to. The policy does not print this, so it is
 * kept apart from the facts. A single premium is already the total.
 */
export function describeTotal(terms: PolicyTerms): PolicyFact | undefined {
  const { premium, laterPremium = premium, frequency, yearsToPay } = terms;
  const payments = frequency && PAYMENTS_A_YEAR[frequency.value];
  if (!premium || !laterPremium || !payments || !yearsToPay) {
    return undefined;
  }
  const years = yearsToPay.value;
  const rupees = payments * (premium.value + laterPremium.value * (years - 1));
  return writeFact("total", { ...premium, value: rupees }, (lines, value) =>
    fill(lines.total, value).replace("@", String(years)),
  );
}
