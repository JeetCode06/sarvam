import { describe, expect, it } from "vitest";
import { isSevenOrSixty } from "./isSevenOrSixty";
import { promiseWith } from "./testPromise";
import type { PolicyFact } from "./types";

const premiumOf = (value: number): PolicyFact => ({
  id: "premium",
  line: `Yearly premium: ₹${value}.`,
  page: 1,
  number: { name: "rupeesPerPayment", value },
});

const isUnclear = (quote: string, heard: number, inPolicy: number) =>
  isSevenOrSixty(promiseWith({ rupeesPerPayment: heard }, { quote }), [
    premiumOf(inPolicy),
  ]);

describe("isSevenOrSixty", () => {
  it.each(["sath hazar", "Saath hazaar", "saat hajar", "shaat hajar taka"])(
    "cannot tell what '%s' means",
    (quote) => {
      expect(isUnclear(quote, 7000, 60_000)).toBe(true);
      expect(isUnclear(quote, 60_000, 7000)).toBe(true);
    },
  );

  it("knows that Bengali 'shat' may be read as a hundred", () => {
    expect(isUnclear("shat hajar taka", 100_000, 60_000)).toBe(true);
  });

  it("still catches seven thousand when the policy says one lakh", () => {
    expect(isUnclear("saat hazaar", 7000, 100_000)).toBe(false);
  });

  it("is clear when neither reading fits the policy", () => {
    expect(isUnclear("sath hazar", 7000, 100_000)).toBe(false);
  });

  it.each(["seven thousand", "सात हज़ार", "7000", "satrah hazar"])(
    "is clear for '%s'",
    (quote) => {
      expect(isUnclear(quote, 7000, 60_000)).toBe(false);
    },
  );

  it("ignores policy lines without a number", () => {
    const line = { id: "returns", line: "Not guaranteed.", page: 1 };

    expect(isSevenOrSixty(promiseWith({}, { quote: "sath" }), [line])).toBe(
      false,
    );
  });
});
