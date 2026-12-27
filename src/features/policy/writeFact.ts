import {
  LANGUAGE_CODES,
  type LanguageCode,
} from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyLines } from "@/features/language/text/PageText";
import type {
  NumberName,
  PolicyFact,
  Translations,
} from "@/features/verdict/types";
import type { Term } from "./terms";

export const fill = (line: string, value: number) =>
  line.replace("#", value.toLocaleString("en-IN"));

/** One policy line in every language we speak, or none if the policy is silent. */
export function writeFact<Value>(
  id: string,
  term: Term<Value> | undefined,
  word: (lines: PolicyLines, value: Value) => string,
): PolicyFact | undefined {
  if (!term) {
    return undefined;
  }
  const lineIn = (language: LanguageCode) =>
    word(PAGE_TEXT[language].policyLines, term.value);
  const translations = Object.fromEntries(
    LANGUAGE_CODES.map((language) => [language, lineIn(language)]),
  ) as Translations;
  return { id, line: lineIn("en-IN"), translations, page: term.page };
}

/** Lets code compare the line with a number the agent gives. */
export function withNumber(
  fact: PolicyFact | undefined,
  name: NumberName,
  term: Term<number> | undefined,
): PolicyFact | undefined {
  return fact && term ? { ...fact, number: { name, value: term.value } } : fact;
}
