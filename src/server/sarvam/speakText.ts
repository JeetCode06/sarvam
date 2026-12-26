import type { SarvamAI, SarvamAIClient } from "sarvamai";
import type { LanguageCode } from "@/features/language/languages";

/** Calm, everyday voices from Sarvam's Bulbul v4 Flash catalogue. */
const VOICES: Record<LanguageCode, string> = {
  "hi-IN": "aparna_hi_customer",
  "bn-IN": "roopa_bn_conversational",
  "mr-IN": "ishita_mr_conversational",
  "gu-IN": "pooja_gu_conversational",
  "pa-IN": "anand_pa_conversation",
  "ta-IN": "gokul_ta_narration",
  "te-IN": "kavitha_te_conversation",
  "kn-IN": "chaitra_kn_conversation",
  "ml-IN": "anagha_ml_companion",
  "od-IN": "ipsita_or_customer",
  "en-IN": "aparna_en_companion",
};

/** A little slower than normal, because these are terms and amounts. */
const PACE = 0.9;

/** Returns an MP3, base64-encoded. */
export async function speakText(
  client: Pick<SarvamAIClient, "textToSpeech">,
  text: string,
  language: LanguageCode,
): Promise<string> {
  const { audios } = await client.textToSpeech.convert({
    text,
    language_code: language,
    model: "bulbul:v4-flash",
    // The library's own list does not have the newest voices yet.
    speaker: VOICES[language] as SarvamAI.TextToSpeechSpeaker,
    pace: PACE,
    enable_preprocessing: true,
    output_audio_codec: "mp3",
  });
  const [audio] = audios;
  if (!audio) {
    throw new Error("Bulbul returned no audio.");
  }
  return audio;
}
