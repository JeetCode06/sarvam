import { useState } from "react";
import {
  guessLanguage,
  type LanguageCode,
} from "@/features/language/languages";
import { RESULT_TEXT } from "@/features/language/text";
import { useMeanings } from "@/features/language/useMeanings";
import { listOpenPromises } from "@/features/message/listOpenPromises";
import { WriteToAgent } from "@/features/message/WriteToAgent";
import { PolicyLine } from "@/features/policy/PolicyLine";
import { findUnmentioned } from "./findUnmentioned";
import { ResultHeader } from "./ResultHeader";
import type { CheckedPromise, Policy, PolicyFact } from "./types";
import { VerdictRow } from "./VerdictRow";

interface PitchResultProps {
  transcript: string;
  checked: CheckedPromise[];
  policy: Policy;
  onStartAgain: () => void;
}

/** Opens in the language of the pitch, which the listener must understand. */
export function PitchResult(props: Readonly<PitchResultProps>) {
  const { transcript, checked, policy } = props;
  const pitchLanguage = guessLanguage(transcript);
  const [language, setLanguage] = useState(pitchLanguage);
  const { meaningsFor, load } = useMeanings(
    checked.map(({ promise }) => promise.meaningInEnglish),
    pitchLanguage,
  );
  const openPromises = listOpenPromises(checked);

  function choose(chosen: LanguageCode): void {
    setLanguage(chosen);
    void load(chosen);
  }

  return (
    <main lang={language}>
      <ResultHeader {...props} language={language} onChooseLanguage={choose} />
      {checked.length > 0 && (
        <Comparison
          checked={checked}
          meanings={meaningsFor(language)}
          language={language}
        />
      )}
      <Unmentioned
        facts={findUnmentioned(checked, policy)}
        language={language}
      />
      {openPromises.length > 0 && (
        <WriteToAgent promises={openPromises} language={language} />
      )}
    </main>
  );
}

interface ComparisonProps {
  checked: CheckedPromise[];
  meanings?: string[];
  language: LanguageCode;
}

function Comparison({
  checked,
  meanings,
  language,
}: Readonly<ComparisonProps>) {
  const text = RESULT_TEXT[language];
  return (
    <section>
      <h2 className="sr-only">{text.comparison}</h2>
      <div
        aria-hidden="true"
        className="hidden items-end text-xl lg:grid lg:grid-cols-2"
      >
        <p className="px-12 pb-4">{text.agentSaid}</p>
        <p className="sheet px-12 pt-8 pb-4">{text.paperSays}</p>
      </div>
      <ol>
        {checked.map((promise, index) => (
          <VerdictRow
            key={`${index}-${promise.promise.quote}`}
            checked={promise}
            position={index}
            language={language}
            meaning={meanings?.[index]}
          />
        ))}
      </ol>
    </section>
  );
}

interface UnmentionedProps {
  facts: PolicyFact[];
  language: LanguageCode;
}

function Unmentioned({ facts, language }: Readonly<UnmentionedProps>) {
  if (facts.length === 0) {
    return null;
  }
  const text = RESULT_TEXT[language];
  return (
    <section className="grid border-t-2 border-ink lg:grid-cols-2">
      <div className="px-6 py-10 sm:px-12">
        <h2 className="text-4xl leading-tight font-bold">
          {text.unmentionedTitle}
        </h2>
        <p className="mt-3 max-w-md text-lg">{text.unmentionedHelp}</p>
      </div>
      <ul className="sheet px-6 py-6 sm:px-12">
        {facts.map((fact) => (
          <li
            key={fact.id}
            className="border-b border-ink/30 py-4 last:border-0"
          >
            <PolicyLine fact={fact} language={language} />
          </li>
        ))}
      </ul>
    </section>
  );
}
