import type { Turn } from "./turns";

/** Models tidy punctuation when they copy, so only the words are compared. */
const lettersOf = (text: string) =>
  text.toLowerCase().replaceAll(/[^\p{L}\p{M}\p{N}]/gu, "");

/** Room for a "no, no" or "yes madam" before the quote. */
const NEAR_START = 12;

/**
 * What the customer said, if the agent's words are the answer to it. "Yes, of course" means
 * nothing without it.
 */
export function findQuestion(quote: string, turns: Turn[]): string | undefined {
  const words = lettersOf(quote);
  const placeIn = ({ text }: Turn) => lettersOf(text).indexOf(words);
  const position = turns.findIndex(
    (turn) => turn.isAgent && placeIn(turn) >= 0,
  );
  const answer = turns[position];
  if (!answer || placeIn(answer) > NEAR_START) {
    return undefined;
  }
  const before = turns[position - 1];
  return before && !before.isAgent ? before.text : undefined;
}
