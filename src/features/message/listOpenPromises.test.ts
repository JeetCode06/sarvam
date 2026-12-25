import { describe, expect, it } from "vitest";
import { promiseWith } from "@/features/verdict/testPromise";
import { VERDICTS } from "@/features/verdict/types";
import { listOpenPromises } from "./listOpenPromises";

describe("listOpenPromises", () => {
  it("leaves out only what the policy already backs", () => {
    const checked = VERDICTS.map((verdict) => ({
      verdict,
      facts: [],
      promise: promiseWith({}, { quote: verdict }),
      judgement: {
        verdict: "matches" as const,
        probability: 1,
        factId: null,
      },
    }));

    expect(listOpenPromises(checked).map(({ quote }) => quote)).toEqual([
      "contradicts",
      "not_in_paper",
      "not_sure",
    ]);
  });
});
