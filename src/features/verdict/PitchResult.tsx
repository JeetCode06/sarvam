import { useEffect, useRef, useState } from "react";
import { listOpenPromises } from "@/features/message/listOpenPromises";
import { WriteToAgent } from "@/features/message/WriteToAgent";
import { PolicyLine } from "@/features/policy/PolicyLine";
import { guessLanguage } from "@/features/voice/languages";
import { ListenToResult } from "@/features/voice/ListenToResult";
import { Button } from "@/shared/Button";
import { findUnmentioned } from "./findUnmentioned";
import { summarise } from "./summarise";
import { toSpokenReport } from "./toSpokenReport";
import type { CheckedPromise, Policy, PolicyFact } from "./types";
import { VerdictRow } from "./VerdictRow";

interface PitchResultProps {
  transcript: string;
  checked: CheckedPromise[];
  policy: Policy;
  onStartAgain: () => void;
}

export function PitchResult(props: Readonly<PitchResultProps>) {
  const { transcript, checked, policy, onStartAgain } = props;
  const [language, setLanguage] = useState(() => guessLanguage(transcript));
  const openPromises = listOpenPromises(checked);
  const heading = useRef<HTMLHeadingElement>(null);

  // The button that was pressed is gone, so move the reader to the answer.
  useEffect(() => heading.current?.focus(), []);

  return (
    <main>
      <header className="px-6 pt-10 pb-12 sm:px-12 lg:pt-16">
        <p className="text-2xl font-bold">Likh Ke Do</p>
        <h1
          ref={heading}
          tabIndex={-1}
          className="mt-6 max-w-4xl text-5xl leading-none font-bold outline-none sm:text-7xl"
        >
          {summarise(checked)}
        </h1>
        <details className="mt-6 max-w-prose text-lg">
          <summary className="cursor-pointer py-2">
            Read everything we heard
          </summary>
          <p className="mt-2 text-xl text-ballpoint">{transcript}</p>
        </details>
        <div className="mt-6">
          <ListenToResult
            report={toSpokenReport(checked, policy)}
            language={language}
            onChooseLanguage={setLanguage}
          />
        </div>
        <div className="mt-4">
          <Button look="link" onClick={onStartAgain}>
            Try another pitch
          </Button>
        </div>
      </header>
      {checked.length > 0 && <Comparison checked={checked} />}
      <Unmentioned facts={findUnmentioned(checked, policy)} />
      {openPromises.length > 0 && (
        <WriteToAgent
          promises={openPromises}
          language={language}
          onChooseLanguage={setLanguage}
        />
      )}
    </main>
  );
}

function Comparison({ checked }: Readonly<{ checked: CheckedPromise[] }>) {
  return (
    <section>
      <h2 className="sr-only">Each promise next to the policy</h2>
      <div
        aria-hidden="true"
        className="hidden items-end text-xl lg:grid lg:grid-cols-2"
      >
        <p className="px-12 pb-4">The agent said</p>
        <p className="sheet px-12 pt-8 pb-4">The paper says</p>
      </div>
      <ol>
        {checked.map((promise, index) => (
          <VerdictRow
            key={`${index}-${promise.promise.quote}`}
            checked={promise}
            position={index}
          />
        ))}
      </ol>
    </section>
  );
}

function Unmentioned({ facts }: Readonly<{ facts: PolicyFact[] }>) {
  if (facts.length === 0) {
    return null;
  }
  return (
    <section className="grid border-t-2 border-ink lg:grid-cols-2">
      <div className="px-6 py-10 sm:px-12">
        <h2 className="text-4xl leading-tight font-bold">
          Nobody told you this
        </h2>
        <p className="mt-3 max-w-md text-lg">
          These lines are in the policy, but we did not hear them in the pitch.
        </p>
      </div>
      <ul className="sheet px-6 py-6 sm:px-12">
        {facts.map((fact) => (
          <li
            key={fact.id}
            className="border-b border-ink/30 py-4 last:border-0"
          >
            <PolicyLine fact={fact} />
          </li>
        ))}
      </ul>
    </section>
  );
}
