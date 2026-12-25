import type { SarvamAIClient } from "sarvamai";
import type { Policy } from "@/features/verdict/types";
import {
  writeScript,
  type SpeakRequest,
  type SpokenSummary,
} from "@/features/voice/writeScript";
import { PAGE_TEXT } from "@/features/language/text";
import { summarise } from "@/features/verdict/summarise";
import { speakText } from "./sarvam/speakText";
import { translateLines } from "./sarvam/translateLines";

/** Reads out the heading on the page, then the details in the chosen style. */
export async function speakReport(
  client: Pick<SarvamAIClient, "text" | "textToSpeech">,
  { language, style, report }: Omit<SpeakRequest, "terms">,
  policy: Policy,
): Promise<SpokenSummary> {
  const script = writeScript(report, policy);
  const details = await translateLines(client, script, { language, style });
  const text = `${summarise(report.findings, PAGE_TEXT[language])} ${details}`;
  return { text, audio: await speakText(client, text, language) };
}
