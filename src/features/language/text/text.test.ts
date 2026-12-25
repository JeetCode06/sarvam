import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { changesNumbers } from "@/features/voice/changesNumbers";
import { guessLanguage, LANGUAGE_CODES, type LanguageCode } from "../languages";
import { RESULT_TEXT } from "./index";

const INDIAN_LANGUAGES = LANGUAGE_CODES.filter((code) => code !== "en-IN");

/** Marathi and Hindi share a script. */
const scriptOf = (language: LanguageCode) =>
  language === "mr-IN" ? "hi-IN" : language;

function wordsIn(language: LanguageCode): string[] {
  const text = RESULT_TEXT[language];
  const plain = Object.values(text).filter(
    (value) => typeof value === "string",
  );
  return [
    ...plain,
    ...Object.values(text.verdicts),
    text.page(4),
    text.against(2, 7),
  ];
}

describe.each(INDIAN_LANGUAGES)("the results page in %s", (language) => {
  it("is written in the right script everywhere", () => {
    const wrong = wordsIn(language).filter(
      (words) => guessLanguage(words) !== scriptOf(language),
    );
    expect(wrong).toEqual([]);
  });

  it("keeps the counts and the page number", () => {
    const { against, page } = RESULT_TEXT[language];

    expect(against(2, 7).match(/\d+/g)?.toSorted()).toEqual(["2", "7"]);
    expect(against(1, 7).match(/\d+/g)?.toSorted()).toEqual(["1", "7"]);
    expect(page(4)).toContain("4");
  });

  it("gives each verdict its own words", () => {
    const verdicts = Object.values(RESULT_TEXT[language].verdicts);
    expect(new Set(verdicts).size).toBe(verdicts.length);
  });

  it.each(surakshaPlus.facts)("keeps every number in $id", (fact) => {
    const line = fact.translations?.[language] ?? "";
    const digits = (words: string) => words.match(/\d[\d,]*/g) ?? [];

    expect(guessLanguage(line)).toBe(scriptOf(language));
    expect(changesNumbers(fact.line, line)).toBe(false);
    expect(digits(line)).toEqual(digits(fact.line));
  });
});
