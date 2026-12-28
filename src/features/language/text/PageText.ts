import type { Mode } from "@/features/home/modes";
import type {
  Frequency,
  PlanType,
  PolicyKind,
  ReturnType,
} from "@/features/policy/terms";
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

/** One of the ways in, on the first page. */
export interface ChoiceText {
  title: string;
  help: string;
  open: string;
}

/** The page with a policy and a sales call that are ready. */
export interface DemoText {
  title: string;
  help: string;
  kinds: Record<PolicyKind, string>;
  call: string;
  check: string;
  readPolicy: string;
}

/** The page for the visitor's own policy. */
export interface OwnText {
  title: string;
}

/** Questions to ask before signing, and the paper to ask for. */
export interface AskText {
  title: string;
  help: string;
  questions: Record<PolicyKind, string[]>;
  paper: Record<PolicyKind, string>;
  opening: string;
  next: string;
}

/** What insurers say in public about their plans. A # stands for the number. */
export interface PlansText {
  which: string;
  choose: string;
  years: string;
  orOnce: string;
  /** A # for the rupees and an @ for the years. */
  total: string;
  afterYear: string;
  whilePaid: string;
  nothingYet: string;
  afterTwo: string;
  charge: string;
  source: string;
  /** A # for the day we read the document. */
  careful: string;
}

/** What agents often say, for the visitor to tap. */
export interface ToldText {
  title: string;
  help: string;
  lines: Record<PolicyKind, string[]>;
  ownWords: string;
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
  help: string;
  cover: string;
  choose: string;
  reading: string;
  compare: string;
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
  /** A # for the rupees and an @ for the years. */
  total: string;
  lifeCover: string;
  lockIn: string;
  sumInsured: string;
  daysBeforeCover: string;
  oldIllness: string;
  listedIllness: string;
  shareOfEveryClaim: string;
  shareOfSomeClaims: string;
  roomRent: string;
  roomRentPercent: string;
  deductible: string;
}

/** The letter that asks an insurer to cancel a new policy. */
export interface LetterText {
  to: string;
  subject: string;
  plan: string;
  policyNumber: string;
  receivedOn: string;
  toldDifferently: string;
  disagree: string;
  policySays: string;
  request: string;
  name: string;
  phone: string;
}

/** Returning a policy while that is still allowed. */
export interface ExitText {
  title: string;
  help: string;
  received: string;
  future: string;
  daysLeft: (days: number, date: string) => string;
  lastDay: string;
  over: string;
  careful: string;
  edit: string;
  readIt: string;
  email: string;
  letter: LetterText;
}

/**
 * Every word the visitor reads, and the parts of the message to the agent that
 * never change. Each language has its own file.
 */
export interface PageText {
  language: string;
  start: StartText;
  modes: Record<Mode, string>;
  choices: Record<Mode, ChoiceText>;
  demo: DemoText;
  own: OwnText;
  example: { said: string; paper: string };
  ask: AskText;
  plans: PlansText;
  glance: Record<PolicyKind, string>;
  told: ToldText;
  call: CallText;
  upload: UploadText;
  policyLines: PolicyLines;
  problems: Record<ProblemName, string>;
  noPromises: string;
  nothingAgainst: string;
  onlyOneAgainst: string;
  against: (count: number, total: number) => string;
  /** Shown when the demo falls back on words written down before. */
  savedCall: string;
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
  exit: ExitText;
}
