import {
  LANGUAGE_CODES,
  type LanguageCode,
} from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyLines } from "@/features/language/text/PageText";
import type {
  Policy,
  PolicyFact,
  Translations,
} from "@/features/verdict/types";
import type { PolicyTerms, Term } from "./terms";

/** Puts the terms of a policy into plain words, in every language we speak. */
export function describePolicy(terms: PolicyTerms): Policy {
  const { insurer, planName, isMadeUp } = terms;
  const facts = [
    describePlan(terms),
    describePremium(terms),
    describeYearsToPay(terms),
    describeLifeCover(terms),
    describeReturns(terms),
    describeLockIn(terms),
  ].filter((fact) => fact !== undefined);
  return { insurer, planName, isMadeUp, facts };
}

function describePlan({ planType }: PolicyTerms): PolicyFact | undefined {
  return write("product", planType, ({ plan }, type) => plan[type]);
}

function describeReturns({ returns }: PolicyTerms): PolicyFact | undefined {
  return write("returns", returns, (lines, type) => lines.returns[type]);
}

/**
 * Agents talk about a year. A monthly amount cannot be compared with that by
 * code, so only a yearly or single premium counts as a number. It must also
 * stay the same every year.
 */
function describePremium(terms: PolicyTerms): PolicyFact | undefined {
  const frequency = terms.frequency?.value ?? "unknown";
  const later = terms.laterPremium?.value;
  const fact = write("premium", terms.premium, (lines, rupees) => {
    const line = fill(lines.premium[frequency], rupees);
    return later ? `${line} ${fill(lines.laterPremium, later)}` : line;
  });
  const isComparable =
    !later && (frequency === "yearly" || frequency === "once");
  return isComparable
    ? withNumber(fact, "rupeesPerPayment", terms.premium)
    : fact;
}

function describeYearsToPay(terms: PolicyTerms): PolicyFact | undefined {
  const { frequency, yearsToPay } = terms;
  if (frequency?.value === "once") {
    const once = write("years_to_pay", frequency, ({ paidOnce }) => paidOnce);
    return withNumber(once, "yearsToPay", { ...frequency, value: 1 });
  }
  const fact = write("years_to_pay", yearsToPay, (lines, years) =>
    fill(
      frequency?.value === "yearly" ? lines.everyYear : lines.forYears,
      years,
    ),
  );
  return withNumber(fact, "yearsToPay", yearsToPay);
}

function describeLifeCover({ lifeCover }: PolicyTerms): PolicyFact | undefined {
  const fact = write("life_cover", lifeCover, (lines, rupees) =>
    fill(lines.lifeCover, rupees),
  );
  return withNumber(fact, "rupeesOfLifeCover", lifeCover);
}

function describeLockIn(terms: PolicyTerms): PolicyFact | undefined {
  const { yearsLockedIn } = terms;
  const fact = write("lock_in", yearsLockedIn, ({ lockIn }, years) =>
    fill(lockIn, years),
  );
  return withNumber(fact, "yearsLockedIn", yearsLockedIn);
}

const fill = (line: string, value: number) =>
  line.replace("#", value.toLocaleString("en-IN"));

function write<Value>(
  id: string,
  term: Term<Value> | undefined,
  word: (lines: PolicyLines, value: Value) => string,
): PolicyFact | undefined {
  if (!term) {
    return undefined;
  }
  const lineIn = (language: LanguageCode) =>
    word(PAGE_TEXT[language].policyLines, term.value);
  const translations = Object.fromEntries(
    LANGUAGE_CODES.map((language) => [language, lineIn(language)]),
  ) as Translations;
  return { id, line: lineIn("en-IN"), translations, page: term.page };
}

function withNumber(
  fact: PolicyFact | undefined,
  name: NonNullable<PolicyFact["number"]>["name"],
  term: Term<number> | undefined,
): PolicyFact | undefined {
  return fact && term ? { ...fact, number: { name, value: term.value } } : fact;
}
