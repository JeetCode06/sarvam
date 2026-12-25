import { NO_NUMBERS, type AgentPromise, type NumberName } from "./types";

/** Builds a promise for tests. */
export function promiseWith(
  numbers: Partial<Record<NumberName, number>> = {},
  words: Partial<Pick<AgentPromise, "quote" | "meaningInEnglish">> = {},
): AgentPromise {
  return {
    quote: "quote",
    meaningInEnglish: "meaning",
    ...words,
    numbers: { ...NO_NUMBERS, ...numbers },
  };
}
