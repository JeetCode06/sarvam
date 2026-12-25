import type { LanguageCode } from "@/features/language/languages";

/** A promise the policy does not back, in the agent's words and in English. */
export interface OpenPromise {
  quote: string;
  meaningInEnglish: string;
}

export interface MessageRequest {
  language: LanguageCode;
  promises: OpenPromise[];
}
