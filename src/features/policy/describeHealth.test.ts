import { NIROG_TERMS, nirogChhaya } from "@fixtures/nirogChhaya";
import { describe, expect, it } from "vitest";
import { describePolicy } from "./describePolicy";
import type { PolicyTerms } from "./terms";

const onPage = <Value>(value: Value, page = 1) => ({ value, page });
const factsOf = (terms: Partial<PolicyTerms>) =>
  describePolicy({
    insurer: "",
    planName: "",
    sumInsured: onPage(500_000),
    ...terms,
  }).facts.slice(1);

describe("a health policy", () => {
  it("is put into plain words", () => {
    expect(nirogChhaya.facts.map(({ line }) => line)).toEqual([
      "This is a health insurance plan. It pays for treatment. It is not a savings plan.",
      "Yearly premium: ₹18,500.",
      "The insurer pays up to ₹5,00,000 for treatment.",
      "For the first 30 days, only accidents are covered.",
      "Illnesses you already have are covered only after 36 months.",
      "Some illnesses named in the policy are covered only after 24 months.",
      "You pay 20% of every claim yourself.",
      "The insurer pays hospital room rent only up to ₹5,000 a day.",
    ]);
  });

  it("is recognised by its sum insured when the plan type is missing", () => {
    const terms = { ...NIROG_TERMS, planType: undefined };

    expect(describePolicy(terms).kind).toBe("health");
  });

  it("turns a room rent percentage into rupees, on its own page", () => {
    const [fact] = factsOf({ roomRentPercent: onPage(1.5, 4) });

    expect(fact).toMatchObject({
      line: "The insurer pays hospital room rent only up to ₹7,500 a day.",
      page: 4,
      number: { name: "rupeesOfRoomRent", value: 7500 },
    });
  });

  it("keeps the percentage when there is no sum insured to work it out", () => {
    const [fact] = factsOf({
      planType: onPage("health"),
      sumInsured: undefined,
      roomRentPercent: onPage(1),
      roomRentPerDay: onPage(5000),
    });

    expect(fact?.line).toContain("up to 1% of the sum insured a day");
    expect(fact?.number).toBeUndefined();
  });

  it.each([
    [200_000, 4000],
    [1_000_000, 5000],
  ])("uses the lower room rent limit for %i", (sumInsured, rent) => {
    const { facts } = describePolicy({
      insurer: "",
      planName: "",
      sumInsured: onPage(sumInsured),
      roomRentPerDay: onPage(5000),
      roomRentPercent: onPage(2),
    });

    expect(facts.at(-1)?.number?.value).toBe(rent);
  });

  it.each([
    ["illnesses it does not name", { monthsForListedIllness: onPage(24) }],
    ["a share of only some claims", { shareOfSomeClaims: onPage(10) }],
  ])("knows that a line about %s is not the whole story", (_, terms) => {
    const [fact] = factsOf(terms);

    expect(fact?.isPartial).toBe(true);
    expect(fact?.number).toBeUndefined();
  });

  it("states a deductible", () => {
    const [fact] = factsOf({ deductible: onPage(50_000) });

    expect(fact?.line).toBe(
      "The insurer pays only the part of the bill above ₹50,000.",
    );
  });
});
