import type { SarvamAIClient } from "sarvamai";
import type { Policy } from "@/features/verdict/types";
import {
  writeScript,
  type SpeakRequest,
  type SpokenSummary,
} from "@/features/voice/writeScript";
import { speakText } from "./sarvam/speakText";
import { translateLines } from "./sarvam/translateLines";

export async function speakReport(
  client: Pick<SarvamAIClient, "text" | "textToSpeech">,
  { language, style, report }: SpeakRequest,
  policy: Policy,
): Promise<SpokenSummary> {
  const script = writeScript(report, policy);
  const text = await translateLines(client, script, { language, style });
  return { text, audio: await speakText(client, text, language) };
}
