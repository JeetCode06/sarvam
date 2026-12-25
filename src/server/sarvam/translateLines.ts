import type { SarvamAI, SarvamAIClient } from "sarvamai";
import { changesNumbers } from "@/features/voice/changesNumbers";
import type { LanguageCode, SpeechStyle } from "@/features/language/languages";

/** The most Mayura accepts in one request. */
const MAX_CHARACTERS = 1000;

/** Mayura's more casual modes leave too many words in English. */
const MODES: Record<SpeechStyle, SarvamAI.TranslateMode> = {
  everyday: "classic-colloquial",
  formal: "formal",
};

interface Target {
  language: LanguageCode;
  style: SpeechStyle;
}

export async function translateLines(
  client: Pick<SarvamAIClient, "text">,
  lines: string[],
  target: Target,
): Promise<string> {
  if (target.language === "en-IN") {
    return lines.join(" ");
  }

  const translated = await Promise.all(
    packLines(lines).map((text) => translate(client, text, target)),
  );
  return translated.join(" ");
}

/** Translates one short text, or fails if a number changed on the way. */
export async function translate(
  client: Pick<SarvamAIClient, "text">,
  input: string,
  { language, style }: Target,
): Promise<string> {
  const { translated_text } = await client.text.translate({
    input,
    source_language_code: "en-IN",
    target_language_code: language,
    model: "mayura:v1",
    mode: MODES[style],
  });
  if (changesNumbers(input, translated_text)) {
    throw new Error(`Mayura changed a number: ${translated_text}`);
  }
  return translated_text;
}

/** Joins whole lines into as few requests as possible. */
function packLines(lines: string[]): string[] {
  const packs: string[] = [];
  for (const line of lines) {
    const joined = [packs.at(-1), line].filter(Boolean).join(" ");
    if (packs.length > 0 && joined.length <= MAX_CHARACTERS) {
      packs[packs.length - 1] = joined;
    } else {
      packs.push(line);
    }
  }
  return packs;
}
