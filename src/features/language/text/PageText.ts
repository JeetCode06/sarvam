import type { Frequency, PlanType, ReturnType } from "@/features/policy/terms";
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

/** Uploading a recorded conversation. */
export interface CallText {
  title: string;
  help: string;
  choose: string;
  sorting: string;
  agent: string;
  customer: string;
}

/** Choosing a policy of your own instead of the example. */
export interface UploadText {
  title: string;
  help: string;
  cover: string;
  choose: string;
  reading: string;
  compare: string;
  sample: string;
  download: string;
}

/** What a policy says, in plain words. A # stands for the number. */
export interface PolicyLines {
  plan: Record<PlanType, string>;
  returns: Record<ReturnType, string>;
  premium: Record<Frequency | "unknown", string>;
  /** Added to the premium line when later years cost a different amount. */
  laterPremium: string;
  everyYear: string;
  forYears: string;
  paidOnce: string;
  lifeCover: string;
  lockIn: string;
}

/**
 * Every word the visitor reads, and the parts of the message to the agent that
 * never change. Each language has its own file.
 */
export interface PageText {
  language: string;
  start: StartText;
  call: CallText;
  upload: UploadText;
  policyLines: PolicyLines;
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
