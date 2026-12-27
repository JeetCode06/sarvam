import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { NIROG_TERMS } from "@fixtures/nirogChhaya";
import { describe, expect, it } from "vitest";
import { describePolicy } from "./describePolicy";
import type { Frequency, PolicyTerms } from "./terms";

const onPage = <Value>(value: Value, page = 1) => ({ value, page });
const totalOf = (terms: Partial<PolicyTerms>) =>
  describePolicy({ ...SURAKSHA_TERMS, ...terms }).total?.line;

describe("the total of all premiums", () => {
  it("adds up every year", () => {
    expect(totalOf({})).toBe(
      "In total, you will pay ₹10,00,000 over 10 years.",
    );
  });

  it.each([
    ["monthly", "₹6,00,000"],
    ["quarterly", "₹2,00,000"],
    ["half_yearly", "₹1,00,000"],
    ["yearly", "₹50,000"],
  ] as const)(
    "counts the payments in a year when they are %s",
    (every, sum) => {
      const total = totalOf({
        premium: onPage(5000),
        frequency: onPage<Frequency>(every),
      });

      expect(total).toContain(sum);
    },
  );

  it("uses the later premium from the second year", () => {
    const total = totalOf({
      premium: onPage(14_231),
      laterPremium: onPage(14_760),
      yearsToPay: onPage(3),
    });

    expect(total).toContain("₹43,751 over 3 years");
  });

  it.each([
    ["is paid once", { frequency: onPage<Frequency>("once") }],
    ["does not say how often to pay", { frequency: undefined }],
    ["does not say for how long", { yearsToPay: undefined }],
    ["has no premium on it", { premium: undefined }],
  ])("says nothing when the policy %s", (_, terms) => {
    expect(totalOf(terms)).toBeUndefined();
  });

  it("says nothing about a health policy, which is renewed every year", () => {
    const terms = { ...NIROG_TERMS, yearsToPay: onPage(1) };

    expect(describePolicy(terms).total).toBeUndefined();
  });
});
