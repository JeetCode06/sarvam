import { changesNumbers } from "@/features/voice/changesNumbers";
import { toWesternDigits } from "@/shared/toWesternDigits";
import {
  guessLanguage,
  type LanguageCode,
} from "@/features/language/languages";
import type { MessageRequest } from "./types";

/** One promise takes one short sentence. Anything longer has gone wrong. */
const MAX_ITEM_LENGTH = 250;

/** Shorter pieces, such as "every year", may fairly appear twice. */
const MIN_REPEAT_LENGTH = 15;

/** Checks the numbered list the model wrote. Returns what is wrong, if anything. */
export function findFault(
  items: string[],
  { language, promises }: MessageRequest,
): string | undefined {
  const list = items.join("\n");
  if (items.length !== promises.length) {
    return `It lists ${items.length} promises instead of ${promises.length}.`;
  }
  if (!isInLanguage(list, language)) {
    return "It is in the wrong language.";
  }
  if (repeatsItself(list)) {
    return "It says the same thing twice.";
  }
  if (items.some(({ length }) => length > MAX_ITEM_LENGTH)) {
    return "It is too long.";
  }
  if (/[[\]{}<>]/.test(list)) {
    return "It has a blank left to fill in.";
  }

  const allowed = promises.map(
    ({ quote, meaningInEnglish }, index) =>
      `${index + 1} ${quote} ${meaningInEnglish}`,
  );
  return changesNumbers(allowed.join(" "), list)
    ? "It has a number the agent never said."
    : undefined;
}

/** Keeps the numbered lines and drops anything else the model added. */
export function readItems(reply: string): string[] {
  return reply
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\d+[.)]/.test(toWesternDigits(line)));
}

function isInLanguage(list: string, language: LanguageCode): boolean {
  const script = language === "mr-IN" ? "hi-IN" : language;
  return guessLanguage(list) === script;
}

function repeatsItself(list: string): boolean {
  const phrases = list
    .split(/[.,।:\n]/)
    .map((phrase) => phrase.trim())
    .filter(({ length }) => length >= MIN_REPEAT_LENGTH);
  return new Set(phrases).size < phrases.length;
}
