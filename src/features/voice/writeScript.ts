import type { Policy, Verdict } from "@/features/verdict/types";
import { groupDigits } from "@/shared/groupDigits";
import type { LanguageCode, SpeechStyle } from "./languages";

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

/** Writes what the voice says, in English, with the worst news first. */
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
        `You were told: ${meaningInEnglish} But the policy says: ${read(factIds)}`,
    ),
    ...ofKind("not_in_paper").map(
      ({ meaningInEnglish }) =>
        `You were told: ${meaningInEnglish} The policy never mentions this.`,
    ),
    ...ofKind("not_sure").map(
      ({ meaningInEnglish }) =>
        `You were told: ${meaningInEnglish} We are not sure about this one.`,
    ),
    ...report.unmentionedIds.map((id) => `Nobody told you this: ${read([id])}`),
  ].map(groupDigits);

  return [openWith(report.findings), ...keepWhatFits(lines), CLOSING];
}

/** Shorter than the heading on screen, so it translates into plain words. */
function openWith(findings: SpokenFinding[]): string {
  const against = findings.filter(({ verdict }) => verdict === "contradicts");
  if (findings.length === 0) {
    return "We heard no promises about the policy.";
  }
  if (against.length === 0) {
    return "Nothing we heard goes against the policy.";
  }
  return `${against.length} of the ${findings.length} promises do not match the policy.`;
}

function keepWhatFits(lines: string[]): string[] {
  let characters = 0;
  const cut = lines.findIndex((line) => {
    characters += line.length;
    return characters > MAX_CHARACTERS;
  });
  return cut === -1 ? lines : [...lines.slice(0, cut), CUT_SHORT];
}
