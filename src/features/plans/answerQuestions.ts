import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PageText } from "@/features/language/text/PageText";
import { fill } from "@/features/policy/writeFact";
import type { PublicPlan } from "./publicPlans";

const EXAMPLE_PREMIUM = 100_000;

/**
 * The insurer's own answers, in the order of the five life questions. Stored
 * sentences only, so a plan can never be described in words we did not check.
 */
export function answerQuestions(
  plan: PublicPlan,
  language: LanguageCode,
): string[] {
  const text = PAGE_TEXT[language];
  return [
    [text.glance.life, sayReturns(plan, text)],
    sayYears(plan, text),
    [sayTotal(plan, text)],
    [sayWhenToTakeOut(plan, text)],
    sayWhatIsLost(plan, text),
  ].map((lines) => lines.join(" "));
}

function sayReturns({ returns }: PublicPlan, text: PageText): string {
  return returns === "guaranteed"
    ? text.plans.whilePaid
    : text.policyLines.returns[returns];
}

function sayYears({ years, canPayOnce }: PublicPlan, text: PageText): string[] {
  if (!years) {
    return [text.policyLines.paidOnce];
  }
  const line = text.plans.years.replace("#", years.choices);
  return canPayOnce ? [line, text.plans.orOnce] : [line];
}

function sayTotal({ years }: PublicPlan, text: PageText): string {
  return years
    ? fill(text.plans.total, EXAMPLE_PREMIUM * years.shortest).replace(
        "@",
        String(years.shortest),
      )
    : text.policyLines.paidOnce;
}

function sayWhenToTakeOut(plan: PublicPlan, text: PageText): string {
  if (plan.yearsLockedIn) {
    return fill(text.policyLines.lockIn, plan.yearsLockedIn);
  }
  return plan.canStopAfterOneYear ? text.plans.afterYear : text.askInWriting;
}

function sayWhatIsLost(plan: PublicPlan, text: PageText): string[] {
  if (plan.yearsLockedIn) {
    return [fill(text.plans.charge, plan.yearsLockedIn)];
  }
  const { percentAfterTwoYears } = plan;
  return percentAfterTwoYears
    ? [text.plans.nothingYet, fill(text.plans.afterTwo, percentAfterTwoYears)]
    : [text.plans.nothingYet];
}
