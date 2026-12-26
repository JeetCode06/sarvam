import type { ReactNode } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { Policy } from "@/features/verdict/types";
import { PolicyLine } from "./PolicyLine";

interface PolicySheetProps {
  /** Left out until the visitor has added one. */
  policy?: Policy;
  /** A line to read before the policy. */
  note?: string;
  language: LanguageCode;
  children: ReactNode;
}

export function PolicySheet(props: Readonly<PolicySheetProps>) {
  const { policy, note, language, children } = props;
  const text = PAGE_TEXT[language];
  const name = policy
    ? policy.planName || policy.insurer || text.paperSays
    : text.upload.title;

  return (
    <section
      aria-labelledby="policy-title"
      className="sheet px-6 py-10 sm:px-12 lg:pb-16"
    >
      <h2 id="policy-title" className="text-4xl font-bold">
        {name}
      </h2>
      {policy && <Terms policy={policy} note={note} language={language} />}
      {children}
    </section>
  );
}

interface TermsProps {
  policy: Policy;
  note?: string;
  language: LanguageCode;
}

function Terms({ policy, note, language }: Readonly<TermsProps>) {
  const { insurer, isMadeUp, facts } = policy;
  return (
    <>
      <p className="mt-1 text-lg">
        {insurer}
        {isMadeUp && ` (${PAGE_TEXT[language].start.madeUp})`}
      </p>
      {note && (
        <p role="status" className="mt-4 text-xl font-semibold">
          {note}
        </p>
      )}
      <ul className="mt-8 border-t-2 border-ink">
        {facts.map((fact) => (
          <li key={fact.id} className="border-b border-ink/30 py-4">
            <PolicyLine fact={fact} language={language} />
          </li>
        ))}
      </ul>
    </>
  );
}
