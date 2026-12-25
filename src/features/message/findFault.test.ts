import { describe, expect, it } from "vitest";
import type { LanguageCode } from "@/features/voice/languages";
import { findFault } from "./findFault";

const PROMISES = [
  { quote: "একবার ₹1,00,000", meaningInEnglish: "You pay ₹1,00,000 once." },
  { quote: "12% return", meaningInEnglish: "The return is 12% a year." },
];

const faultIn = (lines: string[], language: LanguageCode = "en-IN") =>
  findFault(lines.join("\n"), { language, promises: PROMISES });

describe("findFault", () => {
  it.each([
    ["en-IN", ["Hello,", "1. ₹1,00,000 once", "2. 12% return"]],
    ["en-IN", ["1) ₹1,00,000 once", "2) twelve percent"]],
    ["bn-IN", ["  ১. একবার 1 লাখ টাকা", "  ২. ১২% return"]],
    ["mr-IN", ["1. एकदाच ₹1,00,000", "2. वर्षाला 12%"]],
  ] as [LanguageCode, string[]][])("accepts %s %j", (language, lines) => {
    expect(faultIn(lines, language)).toBeUndefined();
  });

  it.each([
    ["an empty reply", [""], /0 promises instead of 2/],
    ["a dropped promise", ["1. ₹1,00,000 once"], /1 promises instead of 2/],
    ["a wrong amount", ["1. ₹10,000", "2. 12%"], /never said/],
    ["a blank", ["Dear [name]", "1. a", "2. b"], /blank/],
    ["endless text", ["1. a", "2. b", "c".repeat(900)], /too long/],
    ["Hindi in English", ["Hello", "1. एक बार", "2. साल"], /wrong language/],
    [
      "a repeated sentence",
      ["1. a", "2. b", "I will sign after. I will sign after"],
      /twice/,
    ],
    [
      "a repeat hidden behind a greeting",
      ["Hello, you told me this:", "you told me this:", "1. a", "2. b"],
      /twice/,
    ],
  ])("catches %s", (_, lines, fault) => {
    expect(faultIn(lines)).toMatch(fault);
  });

  it("catches a wrong amount written in Bengali digits", () => {
    expect(faultIn(["1. ₹১০,০০০", "2. ১২%"], "bn-IN")).toMatch(/never said/);
  });
});
