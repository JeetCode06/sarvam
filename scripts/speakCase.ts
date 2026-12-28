import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import type { AccuracyCase } from "@fixtures/accuracyCases";
import type { SarvamAI, SarvamAIClient } from "sarvamai";
import type { LanguageCode } from "@/features/language/languages";
import { SAMPLE_RATE } from "@/features/pitch/wav";

const FOLDER = "recordings/spoken";
const MAX_INT16 = 32_768;

/** Not the voices the app uses, except where Sarvam offers only one. */
const AGENTS: Record<LanguageCode, string> = {
  "hi-IN": "aditya_hi_sales",
  "bn-IN": "arnab_bn_conversation",
  "mr-IN": "nilesh_mr_conversation",
  "gu-IN": "bhavik_gu_conversation",
  "pa-IN": "anand_pa_customer",
  "ta-IN": "vijay_ta_narration",
  "te-IN": "tarun_te_narration",
  "kn-IN": "chetan_kn_conversation",
  "ml-IN": "anagha_ml_companion",
  "od-IN": "ipsita_or_customer",
  "en-IN": "dev_en_conversational",
};

/** Says the statement in a Bulbul voice. A saved clip is never paid for twice. */
export async function speakCase(
  client: SarvamAIClient,
  { said, language }: AccuracyCase,
  name: string,
): Promise<Float32Array> {
  const path = `${FOLDER}/${name}.wav`;
  if (!existsSync(path)) {
    const { audios } = await client.textToSpeech.convert({
      text: said,
      language_code: language,
      model: "bulbul:v4-flash",
      speaker: AGENTS[language] as SarvamAI.TextToSpeechSpeaker,
      speech_sample_rate: SAMPLE_RATE,
      output_audio_codec: "wav",
    });
    await mkdir(FOLDER, { recursive: true });
    await writeFile(path, Buffer.from(audios[0] ?? "", "base64"));
  }
  return readWav(await readFile(path));
}

/** Reads 16-bit sound with one channel, which is what we ask Bulbul for. */
function readWav(file: Buffer): Float32Array {
  const start = file.indexOf("data") + 8;
  const samples = Math.floor((file.length - start) / 2);
  return Float32Array.from(
    { length: samples },
    (_, index) => file.readInt16LE(start + index * 2) / MAX_INT16,
  );
}
