import type { SarvamAIClient } from "sarvamai";
import type { Policy } from "@/features/verdict/types";
import type { LanguageCode } from "@/features/voice/languages";
import {
  writeScript,
  type SpokenReport,
  type SpokenSummary,
} from "@/features/voice/writeScript";
import { speakText } from "./sarvam/speakText";
import { translateLines } from "./sarvam/translateLines";

export interface SpeakRequest {
  language: LanguageCode;
  report: SpokenReport;
}

export async function speakReport(
  client: Pick<SarvamAIClient, "text" | "textToSpeech">,
  { language, report }: SpeakRequest,
  policy: Policy,
): Promise<SpokenSummary> {
  const script = writeScript(report, policy);
  const text = await translateLines(client, script, language);
  return { text, audio: await speakText(client, text, language) };
}
