import { useState } from "react";
import { post } from "@/shared/post";
import type { LanguageCode } from "./languages";

type LinesByLanguage = Partial<Record<LanguageCode, string[]>>;

interface Meanings {
  meaningsFor: (reader: LanguageCode) => string[] | undefined;
  load: (reader: LanguageCode) => Promise<void>;
}

/**
 * What each promise means, for a reader who does not know the agent's language.
 * A reader who does gets nothing, because the agent's own words are enough. The
 * English stays on screen until the translation arrives, or if it fails.
 */
export function useMeanings(english: string[], pitch: LanguageCode): Meanings {
  const [known, setKnown] = useState<LinesByLanguage>({ "en-IN": english });

  async function load(reader: LanguageCode): Promise<void> {
    if (reader === pitch || known[reader] || english.length === 0) {
      return;
    }
    try {
      const { lines } = await post<{ lines: string[] }>(
        "/api/translate",
        JSON.stringify({ language: reader, lines: english }),
      );
      setKnown((current) => ({ ...current, [reader]: lines }));
    } catch {
      // The English is already on screen, so there is nothing to report.
    }
  }

  return {
    load,
    meaningsFor: (reader) =>
      reader === pitch ? undefined : (known[reader] ?? english),
  };
}
