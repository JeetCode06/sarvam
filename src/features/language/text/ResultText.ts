import type { Verdict } from "@/features/verdict/types";

/**
 * Every word on the results page, and the parts of the message to the agent
 * that never change. Each language has its own file.
 */
export interface ResultText {
  language: string;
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
