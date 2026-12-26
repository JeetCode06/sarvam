import { useState, useSyncExternalStore } from "react";
import {
  guessLanguage,
  LANGUAGE_CODES,
  toWebTag,
  type LanguageCode,
} from "./languages";

const neverChanges = () => () => undefined;

/** The first language in the browser's settings that this site speaks. */
function readBrowserLanguage(): LanguageCode {
  const known = navigator.languages.map((tag) => {
    const [name] = tag.split("-");
    return LANGUAGE_CODES.find((code) => toWebTag(code).startsWith(`${name}-`));
  });
  return known.find((code) => code !== undefined) ?? "en-IN";
}

/**
 * The language the visitor reads. Many people in India keep their phone in
 * English, so an English browser says little about them: until they choose, a
 * result opens in the language of the pitch, which they must understand.
 */
export function useReaderLanguage() {
  const [chosen, choose] = useState<LanguageCode>();
  const browser = useSyncExternalStore<LanguageCode>(
    neverChanges,
    readBrowserLanguage,
    () => "en-IN",
  );

  return {
    language: chosen ?? browser,
    languageAfter: (pitch: string): LanguageCode =>
      chosen ?? (browser === "en-IN" ? guessLanguage(pitch) : browser),
    choose,
  };
}
