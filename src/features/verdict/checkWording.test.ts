import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { checkWording } from "./checkWording";
import type { Judgement } from "./types";

const check = (overrides: Partial<Judgement>) =>
  checkWording(
    {
      verdict: "contradicts",
      probability: 0.97,
      factId: "returns",
      ...overrides,
    },
    surakshaPlus,
  );

describe("checkWording", () => {
  it("shows the policy line behind a contradiction", () => {
    expect(check({})).toMatchObject({
      verdict: "contradicts",
      facts: [{ page: 4 }],
    });
  });

  it("is sure at exactly 0.9", () => {
    expect(check({ probability: 0.9 }).verdict).toBe("contradicts");
  });

  it("says it is not sure just below 0.9", () => {
    expect(check({ probability: 0.89 })).toEqual({
      verdict: "not_sure",
      facts: [],
    });
  });

  it("never claims a contradiction without a line to show", () => {
    expect(check({ factId: null }).verdict).toBe("not_sure");
    expect(check({ factId: "unknown" }).verdict).toBe("not_sure");
  });

  it("shows no line when the paper is silent", () => {
    expect(check({ verdict: "not_in_paper" })).toEqual({
      verdict: "not_in_paper",
      facts: [],
    });
  });
});
