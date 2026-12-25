import { useState } from "react";
import { post } from "@/shared/post";
import type { LanguageCode } from "./languages";
import { RESULT_TEXT } from "./text";

type LinesByLanguage = Partial<Record<LanguageCode, string[]>>;

interface Meanings {
  meaningsFor: (reader: LanguageCode) => string[] | undefined;
  load: (reader: LanguageCode) => Promise<void>;
}

/**
 * What each promise means, for a reader who does not know the agent's language.
 * A reader who does gets nothing, because the agent's own words are enough. The
 * English comes back only if the translation fails, and picking the language
 * again gives it another try.
 */
export function useMeanings(english: string[], pitch: LanguageCode): Meanings {
  const [known, setKnown] = useState<LinesByLanguage>({ "en-IN": english });
  const show = (reader: LanguageCode, lines?: string[]) =>
    setKnown((current) => ({ ...current, [reader]: lines }));

  async function load(reader: LanguageCode): Promise<void> {
    const failedBefore = reader !== "en-IN" && known[reader] === known["en-IN"];
    const isReady = known[reader] && !failedBefore;
    if (reader === pitch || isReady || english.length === 0) {
      return;
    }
    show(reader, undefined);
    try {
      const { lines } = await post<{ lines: string[] }>(
        "/api/translate",
        JSON.stringify({ language: reader, lines: english }),
      );
      show(reader, lines);
    } catch {
      show(reader, known["en-IN"]);
    }
  }

  return {
    load,
    meaningsFor: (reader) =>
      reader === pitch
        ? undefined
        : (known[reader] ?? english.map(() => RESULT_TEXT[reader].translating)),
  };
}
