import type { SarvamAIClient } from "sarvamai";
import { decideFinding } from "@/features/verdict/decideFinding";
import { groupItems } from "@/features/verdict/groupItems";
import { isRealQuote } from "@/features/verdict/isRealQuote";
import type { PitchReport, Policy } from "@/features/verdict/types";
import { findPromises } from "./sarvam/findPromises";
import { judgePromises } from "./sarvam/judgePromises";

export async function checkPitch(
  client: Pick<SarvamAIClient, "chat" | "decisions">,
  transcript: string,
  policy: Policy,
): Promise<PitchReport> {
  if (!transcript) {
    return { checked: [], inventedQuotes: [] };
  }

  const found = groupItems(await findPromises(client, transcript));
  const isReal = ({ quote }: { quote: string }) =>
    isRealQuote(quote, transcript);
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
