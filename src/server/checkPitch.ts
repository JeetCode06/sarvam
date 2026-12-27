import type { SarvamAIClient } from "sarvamai";
import { joinWords, type Turn } from "@/features/pitch/turns";
import { decideFinding } from "@/features/verdict/decideFinding";
import { groupItems } from "@/features/verdict/groupItems";
import { isRealQuote } from "@/features/verdict/isRealQuote";
import type { PitchReport, Policy } from "@/features/verdict/types";
import { findPromises } from "./sarvam/findPromises";
import { judgePromises } from "./sarvam/judgePromises";

export async function checkPitch(
  client: Pick<SarvamAIClient, "chat" | "decisions">,
  turns: Turn[],
  policy: Policy,
): Promise<PitchReport> {
  // The customer's words can never count as something the agent said.
  const agentWords = joinWords(turns.filter(({ isAgent }) => isAgent));
  if (!agentWords) {
    return { checked: [], inventedQuotes: [] };
  }

  const found = groupItems(await findPromises(client, turns, policy.kind));
  const isReal = ({ quote }: { quote: string }) =>
    isRealQuote(quote, agentWords);
  const judged = await judgePromises(client, found.filter(isReal), policy);

  return {
    checked: judged.map(({ promise, judgement }) => ({
      promise,
      judgement,
      ...decideFinding(promise, judgement, policy),
    })),
    inventedQuotes: found
      .filter((promise) => !isReal(promise))
      .map(({ quote }) => quote),
  };
}
