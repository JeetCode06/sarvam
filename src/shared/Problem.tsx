import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { ProblemName } from "./problems";

interface ProblemProps {
  name?: ProblemName;
  language: LanguageCode;
}

/** An error the visitor can act on. Red text stays on white to be readable. */
export function Problem({ name, language }: Readonly<ProblemProps>) {
  return (
    <div role="alert">
      {name && (
        <p className="mt-5 max-w-md border-l-4 border-correction bg-paper px-4 py-3 text-lg text-correction">
          {PAGE_TEXT[language].problems[name]}
        </p>
      )}
    </div>
  );
}
