import type { PolicyTerms } from "@/features/policy/terms";
import type { Policy, Verdict } from "@/features/verdict/types";
import { groupDigits } from "@/shared/groupDigits";
import type { LanguageCode, SpeechStyle } from "@/features/language/languages";

export interface SpokenFinding {
  verdict: Verdict;
  meaningInEnglish: string;
  factIds: string[];
}

export interface SpokenReport {
  findings: SpokenFinding[];
  unmentionedIds: string[];
}

export interface SpeakRequest {
  language: LanguageCode;
  style: SpeechStyle;
  report: SpokenReport;
  terms: PolicyTerms;
}

export interface SpokenSummary {
  text: string;
  /** An MP3, base64-encoded. */
  audio: string;
}

/** About a minute and a half of speech. */
const MAX_CHARACTERS = 1200;
const CUT_SHORT = "The rest is on the screen.";
const CLOSING =
  "Before you sign, ask the agent to give you every promise in writing.";

/** Writes what the voice says after the heading, in English, worst news first. */
export function writeScript(report: SpokenReport, policy: Policy): string[] {
  const read = (ids: string[]) =>
    policy.facts
      .filter(({ id }) => ids.includes(id))
      .map(({ line }) => line)
      .join(" ");
  const ofKind = (kind: Verdict) =>
    report.findings.filter(({ verdict }) => verdict === kind);

  const lines = [
    ...ofKind("contradicts").map(
      ({ meaningInEnglish, factIds }) =>
        `The agent told you: ${meaningInEnglish} But the insurance policy says: ${read(factIds)}`,
    ),
    ...(policy.total ? [policy.total.line] : []),
    ...ofKind("not_in_paper").map(
      ({ meaningInEnglish }) =>
        `The agent told you: ${meaningInEnglish} We did not find this in the insurance policy.`,
    ),
    ...ofKind("not_sure").map(
      ({ meaningInEnglish }) =>
        `The agent told you: ${meaningInEnglish} We are not sure about this one.`,
    ),
    ...report.unmentionedIds.map(
      (id) => `The agent did not tell you this: ${read([id])}`,
    ),
  ].map(groupDigits);

  return [...keepWhatFits(lines), CLOSING];
}

function keepWhatFits(lines: string[]): string[] {
  let characters = 0;
  const cut = lines.findIndex((line) => {
    characters += line.length;
    return characters > MAX_CHARACTERS;
  });
  return cut === -1 ? lines : [...lines.slice(0, cut), CUT_SHORT];
}
