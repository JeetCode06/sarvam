"use client";

import { useState } from "react";
import { LanguagePicker } from "@/features/language/LanguagePicker";
import { PAGE_TEXT } from "@/features/language/text";
import type { StartText } from "@/features/language/text/PageText";
import { useReaderLanguage } from "@/features/language/useReaderLanguage";
import { PolicySheet } from "@/features/policy/PolicySheet";
import type { PolicyTerms } from "@/features/policy/terms";
import { usePolicy } from "@/features/policy/usePolicy";
import { PitchResult } from "@/features/verdict/PitchResult";
import { GivePitch } from "./GivePitch";
import { Progress } from "./Progress";
import { joinWords } from "./turns";
import { usePitchCheck } from "./usePitchCheck";

export function PitchDemo({ example }: Readonly<{ example: PolicyTerms }>) {
  const chosen = usePolicy(example);
  const { stage, startAgain, ...checks } = usePitchCheck(chosen.terms);
  const { language, languageAfter, choose } = useReaderLanguage();
  // Kept here so that a failed check does not lose what was typed.
  const [typed, setTyped] = useState<string>();

  function tryAnother(): void {
    startAgain();
    if (typed) {
      setTyped("");
    }
  }

  if (stage.name === "done") {
    return (
      <PitchResult
        {...stage}
        language={languageAfter(joinWords(stage.turns))}
        onChooseLanguage={choose}
        onStartAgain={tryAnother}
      />
    );
  }

  const { start } = PAGE_TEXT[language];
  return (
    <main lang={language} className="grid min-h-dvh lg:grid-cols-2">
      <div className="px-6 py-10 sm:px-12 lg:py-16">
        <LanguagePicker language={language} onChoose={choose} />
        <Intro text={start} />
        <div className="mt-10">
          {stage.name === "ready" ? (
            <GivePitch
              problem={stage.problem}
              language={language}
              typed={typed}
              onType={setTyped}
              onRecorded={checks.checkRecording}
              onSubmit={checks.checkText}
              onPickCall={checks.checkCall}
            />
          ) : (
            <Progress stage={stage} language={language} />
          )}
        </div>
        <p className="mt-12 max-w-md">{start.privacy}</p>
      </div>
      <PolicySheet chosen={chosen} language={language} />
    </main>
  );
}

function Intro({ text }: Readonly<{ text: StartText }>) {
  return (
    <>
      <h1 className="mt-8 text-7xl leading-none font-bold sm:text-9xl">
        Likh Ke Do
      </h1>
      <p className="mt-4 max-w-md text-2xl text-pretty">{text.purpose}</p>
      <p className="mt-6 max-w-md text-xl">{text.invite}</p>
    </>
  );
}
