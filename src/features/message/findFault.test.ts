import { describe, expect, it } from "vitest";
import type { LanguageCode } from "@/features/language/languages";
import { findFault, readItems } from "./findFault";

const PROMISES = [
  { quote: "একবার ₹1,00,000", meaningInEnglish: "You pay ₹1,00,000 once." },
  { quote: "12% return", meaningInEnglish: "The return is 12% a year." },
];

const faultIn = (lines: string[], language: LanguageCode = "en-IN") =>
  findFault(readItems(lines.join("\n")), { language, promises: PROMISES });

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
    ["a blank", ["1. [amount]", "2. b"], /blank/],
    ["an endless promise", ["1. a", `2. ${"b".repeat(250)}`], /too long/],
    ["Hindi in English", ["1. एक बार", "2. साल"], /wrong language/],
    [
      "the same promise twice",
      ["1. You pay only once", "2. You pay only once"],
      /twice/,
    ],
  ])("catches %s", (_, lines, fault) => {
    expect(faultIn(lines)).toMatch(fault);
  });

  it("catches a wrong amount written in Bengali digits", () => {
    expect(faultIn(["1. ₹১০,০০০", "2. ১২%"], "bn-IN")).toMatch(/never said/);
  });
});

describe("readItems", () => {
  it("drops a greeting and a closing line the model added", () => {
    const reply = "Hello,\n  1. Pay once\n\n২) 12%\nSign after that.";
    expect(readItems(reply)).toEqual(["1. Pay once", "২) 12%"]);
  });
});
