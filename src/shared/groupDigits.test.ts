import { describe, expect, it } from "vitest";
import { groupDigits } from "./groupDigits";

describe("groupDigits", () => {
  it.each([
    ["A cover of 2500000 rupees.", "A cover of 25,00,000 rupees."],
    ["You pay ₹100000 for 10 years.", "You pay ₹1,00,000 for 10 years."],
    ["You pay ₹1,00,000 once.", "You pay ₹1,00,000 once."],
    ["It ends in 2036.", "It ends in 2036."],
    ["There is no risk.", "There is no risk."],
  ])("turns %j into %j", (text, expected) => {
    expect(groupDigits(text)).toBe(expected);
  });
});
