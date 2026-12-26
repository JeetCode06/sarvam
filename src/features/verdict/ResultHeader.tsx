import { useEffect, useRef } from "react";
import { LanguagePicker } from "@/features/language/LanguagePicker";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Transcript } from "@/features/pitch/Transcript";
import type { Turn } from "@/features/pitch/turns";
import type { PolicyTerms } from "@/features/policy/terms";
import { ListenToResult } from "@/features/voice/ListenToResult";
import { Button } from "@/shared/Button";
import { summarise } from "./summarise";
import { toSpokenReport } from "./toSpokenReport";
import type { CheckedPromise, Policy } from "./types";

interface ResultHeaderProps {
  turns: Turn[];
  checked: CheckedPromise[];
  policy: Policy;
  terms: PolicyTerms;
  language: LanguageCode;
  onChooseLanguage: (language: LanguageCode) => void;
  onStartAgain: () => void;
}

export function ResultHeader(props: Readonly<ResultHeaderProps>) {
  const { turns, checked, policy, terms, language } = props;
  const text = PAGE_TEXT[language];
  const heading = useRef<HTMLHeadingElement>(null);

  // The button that was pressed is gone, so move the reader to the answer.
  useEffect(() => heading.current?.focus(), []);

  return (
    <header className="px-6 pt-10 pb-12 sm:px-12 lg:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-2xl font-bold">Likh Ke Do</p>
        <LanguagePicker language={language} onChoose={props.onChooseLanguage} />
      </div>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-8 max-w-4xl text-5xl leading-tight font-bold outline-none sm:text-7xl"
      >
        {summarise(checked, text)}
      </h1>
      <details className="mt-6 max-w-prose text-lg">
        <summary className="cursor-pointer py-2">{text.readTranscript}</summary>
        <div className="mt-2 text-xl">
          <Transcript turns={turns} language={language} />
        </div>
      </details>
      <div className="mt-6">
        <ListenToResult
          report={toSpokenReport(checked, policy)}
          terms={terms}
          language={language}
        />
      </div>
      <div className="mt-4">
        <Button look="link" onClick={props.onStartAgain}>
          {text.tryAnother}
        </Button>
      </div>
    </header>
  );
}
