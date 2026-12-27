import type { SarvamAIClient } from "sarvamai";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { describePolicy } from "@/features/policy/describePolicy";
import { lineIn } from "@/features/policy/lineIn";
import type { PolicyKind, PolicyTerms } from "@/features/policy/terms";
import type { SpokenSummary } from "@/features/voice/writeScript";
import { speakText } from "./sarvam/speakText";

/** Either the questions for one kind of insurance, or what a policy says. */
export type ReadAloudRequest = { language: LanguageCode } & (
  { questions: PolicyKind } | { terms: PolicyTerms }
);

/** Only stored sentences are read, so nothing can be lost in translation. */
export async function readAloud(
  client: Pick<SarvamAIClient, "textToSpeech">,
  request: ReadAloudRequest,
): Promise<SpokenSummary> {
  const { language } = request;
  const lines =
    "terms" in request
      ? policyLines(request.terms, language)
      : questionLines(request.questions, language);
  const text = lines.join(" ");
  return { text, audio: await speakText(client, text, language) };
}

function questionLines(kind: PolicyKind, language: LanguageCode): string[] {
  const { ask } = PAGE_TEXT[language];
  return [ask.title, ...ask.questions[kind], ask.paper[kind]].map(endSentence);
}

function policyLines(terms: PolicyTerms, language: LanguageCode): string[] {
  const { kind, facts, total } = describePolicy(terms);
  const lines = [...(total ? [total] : []), ...facts].map((fact) =>
    lineIn(fact, language),
  );
  return [PAGE_TEXT[language].glance[kind], ...lines];
}

/** A heading has no full stop, and the voice needs one to pause. */
const endSentence = (line: string): string =>
  /[.?।]$/.test(line) ? line : `${line}.`;
