import { useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { post, problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import type { OpenPromise } from "./types";

type Draft =
  | { name: "empty"; problem?: ProblemName }
  | { name: "writing" }
  | { name: "ready"; language: LanguageCode; text: string };

/** Gets a message for the agent, which the visitor can then change. */
export function useAgentMessage(promises: OpenPromise[]) {
  const [draft, setDraft] = useState<Draft>({ name: "empty" });

  async function write(language: LanguageCode): Promise<void> {
    setDraft({ name: "writing" });
    try {
      const { message } = await post<{ message: string }>(
        "/api/message",
        JSON.stringify({ language, promises }),
      );
      setDraft({ name: "ready", language, text: message });
    } catch (error) {
      setDraft({ name: "empty", problem: problemIn(error) });
    }
  }

  function edit(text: string): void {
    setDraft((current) =>
      current.name === "ready" ? { ...current, text } : current,
    );
  }

  return { draft, write, edit };
}
