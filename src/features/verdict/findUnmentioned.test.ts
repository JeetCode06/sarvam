import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { findUnmentioned } from "./findUnmentioned";
import { promiseWith } from "./testPromise";
import type { CheckedPromise } from "./types";

const checkedWith = (
  overrides: Partial<CheckedPromise> = {},
): CheckedPromise => ({
  promise: promiseWith(),
  judgement: { verdict: "not_in_paper", probability: 1, factId: null },
  verdict: "not_in_paper",
  facts: [],
  ...overrides,
});

const unmentionedIds = (...checked: CheckedPromise[]) =>
  findUnmentioned(checked, surakshaPlus).map(({ id }) => id);

describe("findUnmentioned", () => {
  it("lists the whole policy when nothing in it was mentioned", () => {
    expect(unmentionedIds(checkedWith())).toHaveLength(
      surakshaPlus.facts.length,
    );
  });

  it("counts a number as mentioned even when another line is shown", () => {
    const promise = promiseWith({ yearsToPay: 1, rupeesPerPayment: 100_000 });

    const ids = unmentionedIds(checkedWith({ promise }));

    expect(ids).not.toContain("premium");
    expect(ids).not.toContain("years_to_pay");
    expect(ids).toContain("lock_in");
  });

  it("counts a line Prism pointed to, even when we are not sure", () => {
    const judgement = {
      verdict: "matches",
      probability: 0.6,
      factId: "returns",
    } as const;

    expect(unmentionedIds(checkedWith({ judgement }))).not.toContain("returns");
  });

  it("counts a line that is shown", () => {
    const facts = surakshaPlus.facts.slice(0, 1);

    expect(unmentionedIds(checkedWith({ facts }))).not.toContain("product");
  });
});
