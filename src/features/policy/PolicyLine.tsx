import { useContext } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyFact } from "@/features/verdict/types";
import { lineIn } from "./lineIn";
import { PolicySource } from "./policySource";

interface PolicyLineProps {
  fact: PolicyFact;
  language: LanguageCode;
  isLit?: boolean;
}

export function PolicyLine(props: Readonly<PolicyLineProps>) {
  const { fact, language, isLit = false } = props;
  const line = lineIn(fact, language);
  return (
    <p className="flex justify-between gap-6 text-xl">
      <span>{isLit ? <mark>{line}</mark> : line}</span>
      <PageLink page={fact.page} language={language} />
    </p>
  );
}

interface PageLinkProps {
  page: number;
  language: LanguageCode;
}

/** Anyone can check our line against the policy's own words. */
function PageLink({ page, language }: Readonly<PageLinkProps>) {
  const address = useContext(PolicySource)(page);
  const label = PAGE_TEXT[language].page(page);
  if (!address) {
    return <span className="shrink-0 text-lg">{label}</span>;
  }
  return (
    <a
      href={address}
      target="_blank"
      className="shrink-0 self-start text-lg underline underline-offset-4 hover:decoration-2"
    >
      {label}
    </a>
  );
}
