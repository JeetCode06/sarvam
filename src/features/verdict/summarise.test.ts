import { describe, expect, it } from "vitest";
import { english } from "@/features/language/text/english";
import { summarise } from "./summarise";
import type { Verdict } from "./types";

const summaryOf = (...verdicts: Verdict[]) =>
  summarise(
    verdicts.map((verdict) => ({ verdict })),
    english,
  );

describe("summarise", () => {
  it.each([
    [[], /no promises/],
    [["matches", "not_sure"], /does not disagree/],
    [["contradicts"], /the one promise/],
    [["contradicts", "matches", "contradicts"], /2 of 3 promises/],
  ] as [Verdict[], RegExp][])("sums up %j", (verdicts, expected) => {
    expect(summaryOf(...verdicts)).toMatch(expected);
  });
});
