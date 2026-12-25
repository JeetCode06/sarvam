import type { SarvamAIClient } from "sarvamai";
import { changesNumbers } from "@/features/voice/changesNumbers";
import type { LanguageCode } from "@/features/voice/languages";

/** The most Mayura accepts in one request. */
const MAX_CHARACTERS = 1000;

export async function translateLines(
  client: Pick<SarvamAIClient, "text">,
  lines: string[],
  language: LanguageCode,
): Promise<string> {
  if (language === "en-IN") {
    return lines.join(" ");
  }

  const translated = await Promise.all(
    packLines(lines).map((text) => translate(client, text, language)),
  );
  return translated.join(" ");
}

async function translate(
  client: Pick<SarvamAIClient, "text">,
  input: string,
  language: LanguageCode,
): Promise<string> {
  const { translated_text } = await client.text.translate({
    input,
    source_language_code: "en-IN",
    target_language_code: language,
    model: "mayura:v1",
    mode: "modern-colloquial",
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
