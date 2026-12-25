import { mkdir, writeFile } from "node:fs/promises";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import {
  LANGUAGE_CODES,
  type LanguageCode,
} from "@/features/language/languages";
import type { SpokenReport } from "@/features/voice/writeScript";
import { createSarvamClient } from "@/server/sarvam/client";
import { speakReport } from "@/server/speakReport";

const FOLDER = "recordings/voices";

const report: SpokenReport = {
  findings: [
    {
      verdict: "contradicts",
      meaningInEnglish: "You pay ₹1,00,000 only once.",
      factIds: ["years_to_pay"],
    },
    {
      verdict: "contradicts",
      meaningInEnglish: "The life cover is ₹25,00,000.",
      factIds: ["life_cover"],
    },
    {
      verdict: "not_in_paper",
      meaningInEnglish: "You get a free health checkup every year.",
      factIds: [],
    },
  ],
  unmentionedIds: ["lock_in"],
};

const client = createSarvamClient();

async function saveVoice(language: LanguageCode): Promise<void> {
  const { text, audio } = await speakReport(
    client,
    { language, style: "everyday", report },
    surakshaPlus,
  );
  await writeFile(`${FOLDER}/${language}.mp3`, Buffer.from(audio, "base64"));
  console.log(`\nPASS ${language}\n${text}`);
}

await mkdir(FOLDER, { recursive: true });
for (const language of LANGUAGE_CODES) {
  await saveVoice(language).catch((error: unknown) => {
    process.exitCode = 1;
    console.log(`\nFAIL ${language}\n`, error);
  });
}
console.log(`\nListen to the files in ${FOLDER}.`);
