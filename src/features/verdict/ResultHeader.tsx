import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Transcript } from "@/features/pitch/Transcript";
import type { Turn } from "@/features/pitch/turns";
import { lineIn } from "@/features/policy/lineIn";
import type { PolicyTerms } from "@/features/policy/terms";
import { Listen } from "@/features/voice/Listen";
import { Button } from "@/shared/Button";
import { PageHeading } from "@/shared/PageHeading";
import { summarise } from "./summarise";
import { toSpokenReport } from "./toSpokenReport";
import type { CheckedPromise, Policy } from "./types";

interface ResultHeaderProps {
  turns: Turn[];
  checked: CheckedPromise[];
  policy: Policy;
  terms: PolicyTerms;
  isSaved: boolean;
  language: LanguageCode;
  onStartAgain: () => void;
}

export function ResultHeader(props: Readonly<ResultHeaderProps>) {
  const { turns, checked, policy, terms, isSaved, language } = props;
  const text = PAGE_TEXT[language];

  return (
    <div className="px-6 pt-10 pb-12 sm:px-12">
      <PageHeading>{summarise(checked, text)}</PageHeading>
      {policy.total && (
        <p className="mt-5 max-w-3xl text-3xl font-semibold">
          {lineIn(policy.total, language)}
        </p>
      )}
      {isSaved && <p className="mt-5 max-w-prose text-lg">{text.savedCall}</p>}
      <details className="mt-6 max-w-prose text-lg">
        <summary className="cursor-pointer py-2">{text.readTranscript}</summary>
        <div className="mt-2 text-xl">
          <Transcript turns={turns} language={language} />
        </div>
      </details>
      <div className="mt-6">
        <Listen
          path="/api/speak"
          content={{ report: toSpokenReport(checked, policy), terms }}
          language={language}
          hasStyles
        />
      </div>
      <div className="mt-4">
        <Button look="link" onClick={props.onStartAgain}>
          {text.tryAnother}
        </Button>
      </div>
    </div>
  );
}
