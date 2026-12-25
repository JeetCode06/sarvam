import type { AgentPromise, PolicyFact } from "./types";

const SEVEN_OR_SIXTY = /\bsh?aa?th?\b/i;
const MEANT = [7, 60];
/** Bengali "shat" is sixty, but it is also read as a hundred. */
const HEARD = [...MEANT, 100];

/**
 * Typed in English letters, seven (saat) and sixty (saath) look the same in
 * Hindi, Bengali and their neighbours. True when one of the readings is exactly
 * what the policy says.
 */
export function isSevenOrSixty(
  { quote, numbers }: AgentPromise,
  facts: PolicyFact[],
): boolean {
  const fitsPolicy = ({ number }: PolicyFact) => {
    if (!number) {
      return false;
    }
    const amount = numbers[number.name] ?? 0;
    return HEARD.some((heard) =>
      MEANT.some((meant) => amount * meant === number.value * heard),
    );
  };
  return SEVEN_OR_SIXTY.test(quote) && facts.some(fitsPolicy);
}
