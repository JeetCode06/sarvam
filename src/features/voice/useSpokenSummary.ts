import { useState } from "react";
import { post, VisitorError } from "@/shared/post";
import type { LanguageCode } from "./languages";
import type { SpokenReport, SpokenSummary } from "./writeScript";

type Voice =
  | { name: "idle"; problem?: string }
  | { name: "loading" }
  | ({ name: "ready"; language: LanguageCode } & SpokenSummary);

const UNKNOWN_PROBLEM = "We could not read this aloud. Try again.";

/** Fetches the result as speech in the language the visitor picks. */
export function useSpokenSummary(report: SpokenReport) {
  const [voice, setVoice] = useState<Voice>({ name: "idle" });

  async function speak(language: LanguageCode): Promise<void> {
    setVoice({ name: "loading" });
    try {
      const summary = await post<SpokenSummary>(
        "/api/speak",
        JSON.stringify({ language, report }),
      );
      setVoice({ name: "ready", language, ...summary });
    } catch (error) {
      const problem =
        error instanceof VisitorError ? error.message : UNKNOWN_PROBLEM;
      setVoice({ name: "idle", problem });
    }
  }

  return { voice, speak, clear: () => setVoice({ name: "idle" }) };
}
