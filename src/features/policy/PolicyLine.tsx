import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyFact } from "@/features/verdict/types";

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
      <span className="shrink-0 text-lg">
        {PAGE_TEXT[language].page(fact.page)}
      </span>
    </p>
  );
}

function lineIn(
  { line, translations }: PolicyFact,
  language: LanguageCode,
): string {
  return language === "en-IN" ? line : (translations?.[language] ?? line);
}
