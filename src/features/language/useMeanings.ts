import { useEffect, useState } from "react";
import { post } from "@/shared/post";
import type { LanguageCode } from "./languages";
import { PAGE_TEXT } from "./text";

type LinesByLanguage = Partial<Record<LanguageCode, string[]>>;

/**
 * What each promise means, for a reader who does not know the agent's language.
 * A reader who does gets nothing, because the agent's own words are enough. The
 * English shows only if the translation fails, and picking the language again
 * gives it another try.
 */
export function useMeanings(
  english: string[],
  pitch: LanguageCode,
  reader: LanguageCode,
): string[] | undefined {
  const [known, setKnown] = useState<LinesByLanguage>({});
  const [failed, setFailed] = useState<LanguageCode>();
  const isNeeded =
    reader !== pitch &&
    reader !== "en-IN" &&
    english.length > 0 &&
    !known[reader];
  const request = JSON.stringify({ language: reader, lines: english });

  useEffect(() => {
    if (!isNeeded) {
      return;
    }
    post<{ lines: string[] }>("/api/translate", request).then(
      ({ lines }) => setKnown((current) => ({ ...current, [reader]: lines })),
      () => setFailed(reader),
    );
    return () => setFailed(undefined);
  }, [isNeeded, reader, request]);

  if (reader === pitch) {
    return undefined;
  }
  if (isNeeded && failed !== reader) {
    return english.map(() => PAGE_TEXT[reader].translating);
  }
  return known[reader] ?? english;
}
