import type { PolicyFact } from "@/features/verdict/types";
import type { PolicyTerms } from "./terms";
import { fill, withNumber, writeFact } from "./writeFact";

/** How long to pay, what the family gets, and when the money can come out. */
export function describeLife(terms: PolicyTerms): (PolicyFact | undefined)[] {
  return [
    describeYearsToPay(terms),
    describeLifeCover(terms),
    writeFact("returns", terms.returns, ({ returns }, type) => returns[type]),
    describeLockIn(terms),
  ];
}

function describeYearsToPay({ frequency, yearsToPay }: PolicyTerms) {
  if (frequency?.value === "once") {
    const once = writeFact(
      "years_to_pay",
      frequency,
      ({ paidOnce }) => paidOnce,
    );
    return withNumber(once, "yearsToPay", { ...frequency, value: 1 });
  }
  const fact = writeFact("years_to_pay", yearsToPay, (lines, years) =>
    fill(
      frequency?.value === "yearly" ? lines.everyYear : lines.forYears,
      years,
    ),
  );
  return withNumber(fact, "yearsToPay", yearsToPay);
}

function describeLifeCover({ lifeCover }: PolicyTerms) {
  const fact = writeFact("life_cover", lifeCover, (lines, rupees) =>
    fill(lines.lifeCover, rupees),
  );
  return withNumber(fact, "rupeesOfLifeCover", lifeCover);
}

function describeLockIn({ yearsLockedIn }: PolicyTerms) {
  const fact = writeFact("lock_in", yearsLockedIn, ({ lockIn }, years) =>
    fill(lockIn, years),
  );
  return withNumber(fact, "yearsLockedIn", yearsLockedIn);
}
