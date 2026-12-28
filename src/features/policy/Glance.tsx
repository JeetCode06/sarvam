import type { ReactNode } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { Policy } from "@/features/verdict/types";
import { Listen } from "@/features/voice/Listen";
import { PageHeading } from "@/shared/PageHeading";
import { describePolicy } from "./describePolicy";
import { lineIn } from "./lineIn";
import type { PolicyKind, PolicyTerms } from "./terms";

/** What people most often get wrong, or are never told. */
const WHAT_MATTERS: Record<PolicyKind, string[]> = {
  life: ["years_to_pay", "lock_in", "returns"],
  health: ["old_illness", "share", "some_share", "room_rent"],
};

interface GlanceProps {
  terms: PolicyTerms;
  language: LanguageCode;
  children?: ReactNode;
}

/** The answer first: what this really is, and what it will cost. */
export function Glance(props: Readonly<GlanceProps>) {
  const { terms, language, children } = props;
  const policy = describePolicy(terms);
  return (
    <section className="px-6 pt-10 pb-12 sm:px-12">
      <PageHeading>{PAGE_TEXT[language].glance[policy.kind]}</PageHeading>
      <ul className="mt-6 mb-8 max-w-4xl text-2xl sm:text-3xl">
        {listWhatMatters(policy).map((fact) => (
          <li key={fact.id} className="py-2 first:font-semibold">
            {lineIn(fact, language)}
          </li>
        ))}
      </ul>
      <Listen path="/api/read" content={{ terms }} language={language} />
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** The total already says how many years, so that line is not repeated. */
function listWhatMatters({ kind, facts, total }: Policy) {
  const shown = facts.filter(({ id }) => WHAT_MATTERS[kind].includes(id));
  return total
    ? [total, ...shown.filter(({ id }) => id !== "years_to_pay")]
    : shown;
}
