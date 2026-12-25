import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { Policy } from "@/features/verdict/types";
import { PolicyLine } from "./PolicyLine";

interface PolicySheetProps {
  policy: Policy;
  language: LanguageCode;
}

export function PolicySheet({ policy, language }: Readonly<PolicySheetProps>) {
  return (
    <section
      aria-labelledby="policy-title"
      className="sheet px-6 py-10 sm:px-12 lg:py-16"
    >
      <h2 id="policy-title" className="text-4xl font-bold">
        {policy.planName}
      </h2>
      <p className="mt-1 text-lg">
        {policy.insurer}
        {policy.isMadeUp && ` (${PAGE_TEXT[language].start.madeUp})`}
      </p>
      <ul className="mt-8 border-t-2 border-ink">
        {policy.facts.map((fact) => (
          <li key={fact.id} className="border-b border-ink/30 py-4">
            <PolicyLine fact={fact} language={language} />
          </li>
        ))}
      </ul>
    </section>
  );
}
