import { findAgainst } from "@/features/exit/findAgainst";
import { ReturnPolicy } from "@/features/exit/ReturnPolicy";
import {
  guessLanguage,
  type LanguageCode,
} from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { useMeanings } from "@/features/language/useMeanings";
import { listOpenPromises } from "@/features/message/listOpenPromises";
import { WriteToAgent } from "@/features/message/WriteToAgent";
import { describePolicy } from "@/features/policy/describePolicy";
import type { PolicyTerms } from "@/features/policy/terms";
import { findQuestion } from "@/features/pitch/findQuestion";
import { joinWords, type Turn } from "@/features/pitch/turns";
import { PolicyLine } from "@/features/policy/PolicyLine";
import { findUnmentioned } from "./findUnmentioned";
import { ResultHeader } from "./ResultHeader";
import type { CheckedPromise, PolicyFact } from "./types";
import { VerdictRow } from "./VerdictRow";

interface PitchResultProps {
  turns: Turn[];
  checked: CheckedPromise[];
  terms: PolicyTerms;
  /** The words were written down on another day. */
  isSaved: boolean;
  received: string;
  onReceive: (day: string) => void;
  onStartAgain: () => void;
  language: LanguageCode;
}

export function PitchResult(props: Readonly<PitchResultProps>) {
  const { turns, checked, terms, language } = props;
  const policy = describePolicy(terms);
  const meanings = useMeanings(
    checked.map(({ promise }) => promise.meaningInEnglish),
    guessLanguage(joinWords(turns)),
    language,
  );
  const openPromises = listOpenPromises(checked);

  return (
    <main>
      <ResultHeader {...props} policy={policy} />
      {checked.length > 0 && (
        <Comparison
          turns={turns}
          checked={checked}
          meanings={meanings}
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
      <ReturnPolicy
        policy={policy}
        against={findAgainst(checked)}
        received={props.received}
        onReceive={props.onReceive}
        language={language}
      />
    </main>
  );
}

interface ComparisonProps {
  turns: Turn[];
  checked: CheckedPromise[];
  meanings?: string[];
  language: LanguageCode;
}

function Comparison({
  turns,
  checked,
  meanings,
  language,
}: Readonly<ComparisonProps>) {
  const text = PAGE_TEXT[language];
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
            question={findQuestion(promise.promise.quote, turns)}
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
  const text = PAGE_TEXT[language];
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
