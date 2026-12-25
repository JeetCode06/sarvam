import { useState } from "react";
import { post, problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import type { LanguageCode, SpeechStyle } from "@/features/language/languages";
import type { PolicyTerms } from "@/features/policy/terms";
import type { SpokenReport, SpokenSummary } from "./writeScript";

type Voice =
  | { name: "idle"; problem?: ProblemName }
  | { name: "loading" }
  | ({
      name: "ready";
      language: LanguageCode;
      style: SpeechStyle;
    } & SpokenSummary);

/** Fetches the result as speech in the language the visitor picks. */
export function useSpokenSummary(report: SpokenReport, terms: PolicyTerms) {
  const [voice, setVoice] = useState<Voice>({ name: "idle" });

  async function speak(
    language: LanguageCode,
    style: SpeechStyle,
  ): Promise<void> {
    setVoice({ name: "loading" });
    try {
      const summary = await post<SpokenSummary>(
        "/api/speak",
        JSON.stringify({ language, style, report, terms }),
      );
      setVoice({ name: "ready", language, style, ...summary });
    } catch (error) {
      setVoice({ name: "idle", problem: problemIn(error) });
    }
  }

  return { voice, speak };
}
