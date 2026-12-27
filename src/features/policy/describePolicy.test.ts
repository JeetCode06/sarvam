import { describe, expect, it } from "vitest";
import { describePolicy } from "./describePolicy";
import type { PolicyTerms } from "./terms";

const NAMES = { insurer: "Himgiri Jeevan", planName: "Wealth Shield" };
const onPage = <Value>(value: Value, page = 1) => ({ value, page });

const factsOf = (terms: Partial<PolicyTerms>) =>
  describePolicy({ ...NAMES, ...terms }).facts;

describe("describePolicy", () => {
  it("leaves out what the policy does not say", () => {
    expect(factsOf({})).toEqual([]);
  });

  it("writes amounts the Indian way, with the page they came from", () => {
    const [fact] = factsOf({ lifeCover: onPage(2_500_000, 3) });

    expect(fact).toMatchObject({
      line: "Sum assured on death: ₹25,00,000.",
      page: 3,
      number: { name: "rupeesOfLifeCover", value: 2_500_000 },
    });
    expect(fact?.translations?.["bn-IN"]).toContain("₹25,00,000");
  });

  it("compares a yearly premium by number", () => {
    const [fact] = factsOf({
      premium: onPage(60_000),
      frequency: onPage("yearly"),
    });

    expect(fact?.line).toBe("Yearly premium: ₹60,000.");
    expect(fact?.number).toEqual({ name: "rupeesPerPayment", value: 60_000 });
  });

  it.each([
    ["monthly", "Monthly premium: ₹4,250."],
    ["quarterly", "Premium every 3 months: ₹4,250."],
    ["half_yearly", "Premium every 6 months: ₹4,250."],
  ] as const)("does not compare a %s premium by number", (every, line) => {
    const [fact] = factsOf({
      premium: onPage(4250),
      frequency: onPage(every),
    });

    expect(fact?.line).toBe(line);
    expect(fact?.number).toBeUndefined();
  });

  it("shows both premiums when later years cost more", () => {
    // Printed by a real term plan. Either amount is honest.
    const [fact] = factsOf({
      premium: onPage(14_231),
      laterPremium: onPage(14_760),
      frequency: onPage("yearly"),
    });

    expect(fact?.line).toBe(
      "Yearly premium: ₹14,231. From the second year: ₹14,760.",
    );
    expect(fact?.number).toBeUndefined();
  });

  it("does not guess how often a premium is due", () => {
    const [fact] = factsOf({ premium: onPage(4250) });

    expect(fact?.line).toBe("Each premium: ₹4,250.");
    expect(fact?.number).toBeUndefined();
  });

  it("only says every year when the premium is yearly", () => {
    const yearsToPay = onPage(12);
    const lineFor = (frequency?: PolicyTerms["frequency"]) =>
      factsOf({ yearsToPay, frequency })[0]?.line;

    expect(lineFor(onPage("yearly"))).toContain("every year for 12 years");
    expect(lineFor(onPage("monthly"))).toContain("paid for 12 years");
    expect(lineFor()).toContain("paid for 12 years");
  });

  it("does not mix up the two kinds of policy", () => {
    const mixed = {
      lifeCover: onPage(500_000),
      yearsToPay: onPage(1),
      sumInsured: onPage(500_000),
    };
    const idsIn = (planType: PolicyTerms["planType"]) =>
      factsOf({ ...mixed, planType }).map(({ id }) => id);

    expect(idsIn(onPage("health"))).toEqual(["product", "sum_insured"]);
    expect(idsIn(onPage("term"))).toEqual([
      "product",
      "years_to_pay",
      "life_cover",
    ]);
  });

  it("knows that a single premium is paid once", () => {
    const facts = factsOf({
      premium: onPage(200_000),
      frequency: onPage("once", 2),
    });

    expect(facts).toMatchObject([
      { line: "One-time premium: ₹2,00,000." },
      {
        line: "The premium is paid only once.",
        page: 2,
        number: { name: "yearsToPay", value: 1 },
      },
    ]);
  });
});
