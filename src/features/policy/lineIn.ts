import type { LanguageCode } from "@/features/language/languages";
import type { PolicyFact } from "@/features/verdict/types";

/** What the policy says about one thing, in the reader's language. */
export const lineIn = (
  { line, translations }: PolicyFact,
  language: LanguageCode,
): string => (language === "en-IN" ? line : (translations?.[language] ?? line));
