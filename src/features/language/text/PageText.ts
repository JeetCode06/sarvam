import type { Verdict } from "@/features/verdict/types";
import type { ProblemName } from "@/shared/problems";

/** The start page, up to the moment the verdicts arrive. */
export interface StartText {
  purpose: string;
  invite: string;
  record: string;
  allowMicrophone: string;
  secondsLeft: (seconds: number) => string;
  stop: string;
  typeInstead: string;
  recordInstead: string;
  typeLabel: string;
  fillExample: string;
  check: string;
  listening: string;
  comparing: string;
  privacy: string;
  madeUp: string;
}

/**
 * Every word the visitor reads, and the parts of the message to the agent that
 * never change. Each language has its own file.
 */
export interface PageText {
  language: string;
  start: StartText;
  problems: Record<ProblemName, string>;
  noPromises: string;
  nothingAgainst: string;
  onlyOneAgainst: string;
  against: (count: number, total: number) => string;
  readTranscript: string;
  tryAnother: string;
  comparison: string;
  agentSaid: string;
  paperSays: string;
  verdicts: Record<Verdict, string>;
  translating: string;
  askInWriting: string;
  readYourself: string;
  page: (page: number) => string;
  unmentionedTitle: string;
  unmentionedHelp: string;
  listen: string;
  preparing: string;
  voice: string;
  readAlong: string;
  toFormal: string;
  toEveryday: string;
  writeTitle: string;
  writeHelp: string;
  write: string;
  writing: string;
  emptyDraft: string;
  editDraft: string;
  openWhatsApp: string;
  copy: string;
  copied: string;
  copyBlocked: string;
  messageOpening: string;
  messageRequest: string;
  messageClosing: string;
}
