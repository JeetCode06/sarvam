import type { CheckedPromise } from "@/features/verdict/types";
import type { OpenPromise } from "./types";

/** Only promises the policy does not already back need the agent's word. */
export function listOpenPromises(checked: CheckedPromise[]): OpenPromise[] {
  return checked
    .filter(({ verdict }) => verdict !== "matches")
    .map(({ promise }) => ({
      quote: promise.quote,
      meaningInEnglish: promise.meaningInEnglish,
    }));
}
