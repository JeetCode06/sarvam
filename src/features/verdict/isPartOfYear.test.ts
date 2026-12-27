import { nirogChhaya } from "@fixtures/nirogChhaya";
import { describe, expect, it } from "vitest";
import { isPartOfYear } from "./isPartOfYear";
import { promiseWith } from "./testPromise";

const factsCalled = (...ids: string[]) =>
  nirogChhaya.facts.filter(({ id }) => ids.includes(id));
const saying = (meaningInEnglish: string) =>
  promiseWith({ rupeesPerPayment: 1542 }, { meaningInEnglish });

describe("isPartOfYear", () => {
  it.each([
    "The premium is 1,542 rupees per month.",
    "It costs only 50 rupees a day.",
    "The monthly premium is ₹1,542.",
    "₹4,600 is paid every three months.",
  ])("knows that %j is not about a year", (meaning) => {
    expect(isPartOfYear(saying(meaning), factsCalled("premium"))).toBe(true);
  });

  it.each([
    "The premium is 1,542 rupees per year.",
    "The premium is ₹1,542.",
    "The premium is ₹1,542 and cover starts on the first day.",
  ])("still compares %j", (meaning) => {
    expect(isPartOfYear(saying(meaning), factsCalled("premium"))).toBe(false);
  });

  it("does not excuse another wrong number in the same sentence", () => {
    const promise = saying(
      "₹1,542 a month, and you pay nothing at claim time.",
    );

    expect(isPartOfYear(promise, factsCalled("premium", "share"))).toBe(false);
  });
});
