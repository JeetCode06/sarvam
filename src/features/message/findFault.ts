import { changesNumbers } from "@/features/voice/changesNumbers";
import { toWesternDigits } from "@/shared/toWesternDigits";
import { guessLanguage, type LanguageCode } from "@/features/voice/languages";
import type { MessageRequest } from "./types";

/** Longer messages make a link that WhatsApp may refuse to open. */
const MAX_CHARACTERS = 900;

/** Shorter pieces, such as "every year", may fairly appear twice. */
const MIN_REPEAT_LENGTH = 15;

/** Checks a message the model wrote. Returns what is wrong with it, if anything. */
export function findFault(
  message: string,
  { language, promises }: MessageRequest,
): string | undefined {
  const lines = toWesternDigits(message)
    .split("\n")
    .filter((line) => /^\d+[.)]/.test(line.trim()));
  if (lines.length !== promises.length) {
    return `It lists ${lines.length} promises instead of ${promises.length}.`;
  }
  if (!isInLanguage(message, language)) {
    return "It is in the wrong language.";
  }
  if (repeatsItself(message)) {
    return "It says the same thing twice.";
  }
  if (message.length > MAX_CHARACTERS) {
    return "It is too long.";
  }
  if (/[[\]{}<>]/.test(message)) {
    return "It has a blank left to fill in.";
  }

  const allowed = promises.map(
    ({ quote, meaningInEnglish }, index) =>
      `${index + 1} ${quote} ${meaningInEnglish}`,
  );
  return changesNumbers(allowed.join(" "), message)
    ? "It has a number the agent never said."
    : undefined;
}

function isInLanguage(message: string, language: LanguageCode): boolean {
  const script = language === "mr-IN" ? "hi-IN" : language;
  return guessLanguage(message) === script;
}

function repeatsItself(message: string): boolean {
  const phrases = message
    .split(/[.,।:\n]/)
    .map((phrase) => phrase.trim())
    .filter(({ length }) => length >= MIN_REPEAT_LENGTH);
  return new Set(phrases).size < phrases.length;
}
