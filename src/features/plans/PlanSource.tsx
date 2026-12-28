import { writeDay } from "@/features/exit/freeLook";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { findPlan, READ_ON, type PlanId } from "./publicPlans";

interface PlanSourceProps {
  plan: PlanId;
  language: LanguageCode;
}

/** Where the answers come from, so that nobody has to take our word. */
export function PlanSource({ plan, language }: Readonly<PlanSourceProps>) {
  const { plans } = PAGE_TEXT[language];
  const { uin, document } = findPlan(plan);
  return (
    <div className="mt-6 max-w-xl text-lg">
      <a
        href={document}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block py-2 font-semibold underline underline-offset-4 hover:decoration-2"
      >
        {plans.source}
      </a>
      <p>UIN {uin}</p>
      <p className="mt-2">
        {plans.careful.replace("#", writeDay(READ_ON, language))}
      </p>
    </div>
  );
}
