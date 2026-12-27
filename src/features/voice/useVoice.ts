import { useState } from "react";
import { post, problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import type { LanguageCode, SpeechStyle } from "@/features/language/languages";
import type { SpokenSummary } from "./writeScript";

type Voice =
  | { name: "idle"; problem?: ProblemName }
  | { name: "loading" }
  | ({
      name: "ready";
      language: LanguageCode;
      style: SpeechStyle;
    } & SpokenSummary);

/** Asks our server to read something aloud in the visitor's language. */
export function useVoice(path: string, content: object) {
  const [voice, setVoice] = useState<Voice>({ name: "idle" });

  async function speak(
    language: LanguageCode,
    style: SpeechStyle,
  ): Promise<void> {
    setVoice({ name: "loading" });
    try {
      const summary = await post<SpokenSummary>(
        path,
        JSON.stringify({ language, style, ...content }),
      );
      setVoice({ name: "ready", language, style, ...summary });
    } catch (error) {
      setVoice({ name: "idle", problem: problemIn(error) });
    }
  }

  return { voice, speak };
}
