import type { Policy, PolicyFact } from "@/features/verdict/types";
import { describeHealth } from "./describeHealth";
import { describeLife } from "./describeLife";
import { describeTotal } from "./describeTotal";
import { kindOf, type PolicyTerms } from "./terms";
import { fill, withNumber, writeFact } from "./writeFact";

/** Puts the terms of a policy into plain words, in every language we speak. */
export function describePolicy(terms: PolicyTerms): Policy {
  const { insurer, planName, isMadeUp, planType } = terms;
  const kind = kindOf(terms);
  const facts = [
    writeFact("product", planType, ({ plan }, type) => plan[type]),
    describePremium(terms),
    ...(kind === "health" ? describeHealth(terms) : describeLife(terms)),
  ].filter((fact) => fact !== undefined);
  // Our words for a health policy have no number of years to pay.
  const total = kind === "life" ? describeTotal(terms) : undefined;
  return { insurer, planName, isMadeUp, kind, facts, total };
}

/**
 * Agents talk about a year. A monthly amount cannot be compared with that by
 * code, so only a yearly or single premium counts as a number. It must also
 * stay the same every year.
 */
function describePremium(terms: PolicyTerms): PolicyFact | undefined {
  const frequency = terms.frequency?.value ?? "unknown";
  const later = terms.laterPremium?.value;
  const fact = writeFact("premium", terms.premium, (lines, rupees) => {
    const line = fill(lines.premium[frequency], rupees);
    return later ? `${line} ${fill(lines.laterPremium, later)}` : line;
  });
  const isComparable =
    !later && (frequency === "yearly" || frequency === "once");
  return isComparable
    ? withNumber(fact, "rupeesPerPayment", terms.premium)
    : fact;
}
