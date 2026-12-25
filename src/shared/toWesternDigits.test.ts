import { describe, expect, it } from "vitest";
import { toWesternDigits } from "./toWesternDigits";

describe("toWesternDigits", () => {
  it.each([
    ["१० साल", "10 साल"],
    ["১০ বছর", "10 বছর"],
    ["੧੦ ਸਾਲ", "10 ਸਾਲ"],
    ["૧૦ વર્ષ", "10 વર્ષ"],
    ["௧0 ஆண்டு", "10 ஆண்டு"],
    ["౧౦ సంవత్సరాలు", "10 సంవత్సరాలు"],
    ["೧೦ ವರ್ಷ", "10 ವರ್ಷ"],
    ["10 years", "10 years"],
  ])("turns %j into %j", (text, expected) => {
    expect(toWesternDigits(text)).toBe(expected);
  });
});
