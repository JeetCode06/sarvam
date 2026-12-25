import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { checkNumbers } from "./checkNumbers";
import { promiseWith } from "./testPromise";

describe("checkNumbers", () => {
  it("catches 'pay only once' even when the amount is right", () => {
    const promise = promiseWith({ yearsToPay: 1, rupeesPerPayment: 100_000 });

    expect(checkNumbers(promise, surakshaPlus)).toMatchObject({
      verdict: "contradicts",
      facts: [{ id: "years_to_pay", page: 2 }],
    });
  });

  it("shows both lines behind two correct numbers", () => {
    const promise = promiseWith({ yearsToPay: 10, rupeesPerPayment: 100_000 });

    expect(checkNumbers(promise, surakshaPlus)).toMatchObject({
      verdict: "matches",
      facts: [{ id: "premium" }, { id: "years_to_pay" }],
    });
  });

  it("matches ten lakh written in plain units", () => {
    const promise = promiseWith({ rupeesOfLifeCover: 1_000_000 });

    expect(checkNumbers(promise, surakshaPlus)).toMatchObject({
      verdict: "matches",
      facts: [{ id: "life_cover" }],
    });
  });

  it("treats zero as a real number", () => {
    const promise = promiseWith({ yearsLockedIn: 0 });

    expect(checkNumbers(promise, surakshaPlus).verdict).toBe("contradicts");
  });

  it("finds nothing when the agent gave no number", () => {
    expect(checkNumbers(promiseWith(), surakshaPlus)).toEqual({
      verdict: "not_in_paper",
      facts: [],
    });
  });

  it("does not accuse anyone when the policy leaves the number out", () => {
    const silent = { ...surakshaPlus, facts: [] };

    expect(checkNumbers(promiseWith({ yearsToPay: 1 }), silent)).toEqual({
      verdict: "not_in_paper",
      facts: [],
    });
  });
});
