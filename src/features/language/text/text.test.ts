import { nirogChhaya } from "@fixtures/nirogChhaya";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { FREE_LOOK_DAYS, writeDay } from "@/features/exit/freeLook";
import { EXAMPLE_PITCHES } from "@/features/pitch/examples";
import { MAX_CALL_MINUTES } from "@/features/pitch/limits";
import { MAX_POLICY_PAGES } from "@/features/policy/limits";
import { POLICY_KINDS } from "@/features/policy/terms";
import { changesNumbers } from "@/features/voice/changesNumbers";
import { guessLanguage, LANGUAGE_CODES, type LanguageCode } from "../languages";
import { PAGE_TEXT } from "./index";

const INDIAN_LANGUAGES = LANGUAGE_CODES.filter((code) => code !== "en-IN");

/** Marathi and Hindi share a script. */
const scriptOf = (language: LanguageCode) =>
  language === "mr-IN" ? "hi-IN" : language;

function policyLinesOf(language: LanguageCode): string[] {
  const { plan, returns, premium, ...rest } = PAGE_TEXT[language].policyLines;
  return [plan, returns, premium, rest].flatMap((lines) =>
    Object.values(lines),
  );
}

function exitWordsOf(language: LanguageCode): string[] {
  const { letter, daysLeft, ...rest } = PAGE_TEXT[language].exit;
  const last = daysLeft(12, writeDay("2027-01-08", language));
  return [...Object.values(rest), ...Object.values(letter), last];
}

function demoWordsOf(language: LanguageCode): string[] {
  const { kinds, ...rest } = PAGE_TEXT[language].demo;
  return [...Object.values(rest), ...Object.values(kinds)];
}

function newWordsOf(language: LanguageCode): string[] {
  const { example, ask, glance, plans, told } = PAGE_TEXT[language];
  return [
    ...[example, ask.paper, glance, plans].flatMap((group) =>
      Object.values(group),
    ),
    ...[ask.title, ask.help, ask.opening, ask.next],
    ...[told.title, told.help, told.ownWords],
    ...POLICY_KINDS.flatMap((kind) => [
      ...ask.questions[kind],
      ...told.lines[kind],
    ]),
  ];
}

function wordsIn(language: LanguageCode): string[] {
  const text = PAGE_TEXT[language];
  const plain = Object.values(text).filter(
    (value) => typeof value === "string",
  );
  return [
    ...plain,
    ...Object.values(text.verdicts),
    ...Object.values(text.problems),
    ...Object.values(text.start).filter((value) => typeof value === "string"),
    text.start.secondsLeft(12),
    ...Object.values(text.modes),
    ...Object.values(text.choices).flatMap((choice) => Object.values(choice)),
    ...demoWordsOf(language),
    ...Object.values(text.own),
    ...newWordsOf(language),
    ...Object.values(text.call),
    ...Object.values(text.upload),
    ...policyLinesOf(language),
    ...exitWordsOf(language),
    text.page(4),
    text.against(2, 7),
  ];
}

describe.each(INDIAN_LANGUAGES)("the page in %s", (language) => {
  it("is written in the right script everywhere", () => {
    const wrong = wordsIn(language).filter(
      (words) => guessLanguage(words) !== scriptOf(language),
    );
    expect(wrong).toEqual([]);
  });

  it("keeps the counts and the page number", () => {
    const { against, page, start } = PAGE_TEXT[language];

    expect(against(2, 7).match(/\d+/g)?.toSorted()).toEqual(["2", "7"]);
    expect(against(1, 7).match(/\d+/g)?.toSorted()).toEqual(["1", "7"]);
    expect(page(4)).toContain("4");
    expect(start.secondsLeft(12)).toContain("12");
    expect(start.invite).toContain("30");
  });

  it.each(POLICY_KINDS)("keeps the numbers of the %s pitch", (kind) => {
    const pitch = EXAMPLE_PITCHES[kind][language];
    const digits = (words: string) => words.match(/\d[\d,]*/g);

    expect(guessLanguage(pitch)).toBe(scriptOf(language));
    expect(digits(pitch)).toEqual(digits(EXAMPLE_PITCHES[kind]["en-IN"]));
  });

  it("keeps the numbers and the blanks of every policy line", () => {
    const marks = (line: string) => line.match(/[#@]|\d+/g)?.toSorted() ?? [];

    const linesOf = (code: LanguageCode) => [
      ...policyLinesOf(code),
      ...Object.values(PAGE_TEXT[code].plans),
    ];

    expect(linesOf(language).map(marks)).toEqual(linesOf("en-IN").map(marks));
  });

  it("states the same limits for an upload as the English", () => {
    const { call, upload, problems } = PAGE_TEXT[language];

    expect(upload.help).toContain(String(MAX_POLICY_PAGES));
    expect(upload.cover).toContain("45");
    expect(call.help).toContain(String(MAX_CALL_MINUTES));
    expect(call.help).toContain("45");
    expect(problems.callTooLong).toContain(String(MAX_CALL_MINUTES));
    expect(problems.policyTooLong).toContain(String(MAX_POLICY_PAGES));
  });

  it("states the same days and phone number for returning a policy", () => {
    const digits = (words: string) => words.match(/\d+/g)?.toSorted() ?? [];
    const { exit } = PAGE_TEXT[language];

    expect(exit.help).toContain(String(FREE_LOOK_DAYS));
    expect(exit.over).toContain("155255");
    expect(digits(exit.letter.request)).toEqual(["7"]);
    expect(digits(exit.daysLeft(12, "8"))).toEqual(["12", "8"]);
  });

  it("has the same example and the same number of questions", () => {
    const digits = (words: string) => words.match(/\d[\d,]*\d/g);
    const { example, ask, told } = PAGE_TEXT[language];
    const { "en-IN": english } = PAGE_TEXT;

    expect(digits(example.said)).toEqual(digits(english.example.said));
    expect(digits(example.paper)?.toSorted()).toEqual(
      digits(english.example.paper)?.toSorted(),
    );
    for (const kind of POLICY_KINDS) {
      expect(ask.questions[kind]).toHaveLength(5);
      expect(told.lines[kind]).toHaveLength(4);
    }
  });

  it("gives each verdict its own words", () => {
    const verdicts = Object.values(PAGE_TEXT[language].verdicts);
    expect(new Set(verdicts).size).toBe(verdicts.length);
  });

  it.each([...surakshaPlus.facts, ...nirogChhaya.facts])(
    "keeps every number in $id",
    (fact) => {
      const line = fact.translations?.[language] ?? "";
      const digits = (words: string) => words.match(/\d[\d,]*/g) ?? [];

      expect(guessLanguage(line)).toBe(scriptOf(language));
      expect(changesNumbers(fact.line, line)).toBe(false);
      expect(digits(line)).toEqual(digits(fact.line));
    },
  );
});
