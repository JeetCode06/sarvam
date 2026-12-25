import type { LanguageCode } from "@/features/language/languages";

/**
 * Numbers an agent can promise. Each has its own name and unit, so rupees can
 * never be compared with years.
 */
export const NUMBER_NAMES = [
  "yearsToPay",
  "rupeesPerPayment",
  "rupeesOfLifeCover",
  "yearsLockedIn",
] as const;

export type NumberName = (typeof NUMBER_NAMES)[number];

export interface AgentPromise {
  /** The agent's own words, copied from the transcript. */
  quote: string;
  meaningInEnglish: string;
  numbers: Record<NumberName, number | null>;
}

export const NO_NUMBERS: AgentPromise["numbers"] = {
  yearsToPay: null,
  rupeesPerPayment: null,
  rupeesOfLifeCover: null,
  yearsLockedIn: null,
};

/** One statement as the model returns it, holding at most one number. */
export interface SpokenItem {
  quote: string;
  meaningInEnglish: string;
  kind: NumberName | "wording";
  amount: number | null;
}

/** The same line in Indian languages. English is the original. */
export type Translations = Record<Exclude<LanguageCode, "en-IN">, string>;

export interface PolicyFact {
  id: string;
  line: string;
  translations?: Translations;
  page: number;
  number?: { name: NumberName; value: number };
}

export interface Policy {
  insurer: string;
  isMadeUp?: boolean;
  planName: string;
  facts: PolicyFact[];
}

export const VERDICTS = [
  "matches",
  "contradicts",
  "not_in_paper",
  "not_sure",
] as const;

export type Verdict = (typeof VERDICTS)[number];

/** What Sarvam Prism thinks of one promise. */
export interface Judgement {
  verdict: Exclude<Verdict, "not_sure">;
  probability: number;
  factId: string | null;
}

export interface Finding {
  verdict: Verdict;
  /** The policy lines that support the verdict. */
  facts: PolicyFact[];
}

export interface CheckedPromise extends Finding {
  promise: AgentPromise;
  judgement: Judgement;
}

export interface PitchReport {
  checked: CheckedPromise[];
  /** Quotes the model gave that are not in the transcript. */
  inventedQuotes: string[];
}
