import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { OwnPolicy } from "./OwnPolicy";
import { PolicyLine } from "./PolicyLine";
import type { ChosenPolicy } from "./usePolicy";

interface PolicySheetProps {
  chosen: ChosenPolicy;
  language: LanguageCode;
}

export function PolicySheet({ chosen, language }: Readonly<PolicySheetProps>) {
  const { policy, isOwn } = chosen;
  const text = PAGE_TEXT[language];

  return (
    <section
      aria-labelledby="policy-title"
      className="sheet px-6 py-10 sm:px-12 lg:py-16"
    >
      <h2 id="policy-title" className="text-4xl font-bold">
        {policy.planName || policy.insurer || text.paperSays}
      </h2>
      <p className="mt-1 text-lg">
        {policy.insurer}
        {policy.isMadeUp && ` (${text.start.madeUp})`}
      </p>
      {isOwn && (
        <p role="status" className="mt-4 text-xl font-semibold">
          {text.upload.compare}
        </p>
      )}
      <ul className="mt-8 border-t-2 border-ink">
        {policy.facts.map((fact) => (
          <li key={fact.id} className="border-b border-ink/30 py-4">
            <PolicyLine fact={fact} language={language} />
          </li>
        ))}
      </ul>
      <OwnPolicy chosen={chosen} language={language} />
    </section>
  );
}
