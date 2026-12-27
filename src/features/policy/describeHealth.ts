import type { PolicyFact } from "@/features/verdict/types";
import type { PolicyTerms, Term } from "./terms";
import { fill, withNumber, writeFact } from "./writeFact";

/** What a health policy covers, how long to wait, and what the customer pays. */
export function describeHealth(terms: PolicyTerms): (PolicyFact | undefined)[] {
  return [
    describeSumInsured(terms),
    ...describeWaits(terms),
    ...describeShare(terms),
    describeRoomRent(terms),
    writeFact("deductible", terms.deductible, (lines, rupees) =>
      fill(lines.deductible, rupees),
    ),
  ];
}

function describeSumInsured({ sumInsured }: PolicyTerms) {
  const fact = writeFact("sum_insured", sumInsured, (lines, rupees) =>
    fill(lines.sumInsured, rupees),
  );
  return withNumber(fact, "rupeesOfTreatmentCover", sumInsured);
}

/**
 * Each policy names its own illnesses for the last wait, and we do not know
 * them. So that line can never be used to accuse anyone.
 */
function describeWaits(terms: PolicyTerms) {
  const { daysBeforeCover, monthsForOldIllness, monthsForListedIllness } =
    terms;
  const firstDays = writeFact("first_days", daysBeforeCover, (lines, days) =>
    fill(lines.daysBeforeCover, days),
  );
  const oldIllness = writeFact(
    "old_illness",
    monthsForOldIllness,
    (lines, months) => fill(lines.oldIllness, months),
  );
  return [
    withNumber(firstDays, "daysBeforeCover", daysBeforeCover),
    withNumber(oldIllness, "monthsForOldIllness", monthsForOldIllness),
    asPartial(
      writeFact("listed_illness", monthsForListedIllness, (lines, months) =>
        fill(lines.listedIllness, months),
      ),
    ),
  ];
}

/** A share of only some claims cannot settle what the agent said about all. */
function describeShare({ shareOfEveryClaim, shareOfSomeClaims }: PolicyTerms) {
  const every = writeFact("share", shareOfEveryClaim, (lines, percent) =>
    fill(lines.shareOfEveryClaim, percent),
  );
  return [
    withNumber(every, "percentYouPay", shareOfEveryClaim),
    asPartial(
      writeFact("some_share", shareOfSomeClaims, (lines, percent) =>
        fill(lines.shareOfSomeClaims, percent),
      ),
    ),
  ];
}

const asPartial = (fact: PolicyFact | undefined) =>
  fact && { ...fact, isPartial: true };

function describeRoomRent({
  roomRentPercent,
  roomRentPerDay,
  sumInsured,
}: PolicyTerms) {
  // Without the sum insured, nobody can tell how many rupees this is.
  if (roomRentPercent && !sumInsured) {
    return writeFact("room_rent", roomRentPercent, (lines, percent) =>
      fill(lines.roomRentPercent, percent),
    );
  }
  const share =
    roomRentPercent && sumInsured && shareOf(roomRentPercent, sumInsured);
  const rupees = lowest(share, roomRentPerDay);
  const fact = writeFact("room_rent", rupees, (lines, value) =>
    fill(lines.roomRent, value),
  );
  return withNumber(fact, "rupeesOfRoomRent", rupees);
}

/** "1% of the sum insured" means little until it is an amount. */
const shareOf = (percent: Term<number>, sum: Term<number>): Term<number> => ({
  value: Math.round((percent.value * sum.value) / 100),
  page: percent.page,
});

/** Many policies pay "2% of the sum insured, at most ₹5,000 a day". */
function lowest(
  share?: Term<number>,
  limit?: Term<number>,
): Term<number> | undefined {
  if (!share || !limit) {
    return share ?? limit;
  }
  return share.value < limit.value ? share : limit;
}
