import { useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { post, VisitorError } from "@/shared/post";
import type { OpenPromise } from "./types";

type Draft =
  | { name: "empty"; problem?: string }
  | { name: "writing" }
  | { name: "ready"; language: LanguageCode; text: string };

const UNKNOWN_PROBLEM = "We could not write the message. Try again.";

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
      const problem =
        error instanceof VisitorError ? error.message : UNKNOWN_PROBLEM;
      setDraft({ name: "empty", problem });
    }
  }

  function edit(text: string): void {
    setDraft((current) =>
      current.name === "ready" ? { ...current, text } : current,
    );
  }

  return { draft, write, edit };
}
