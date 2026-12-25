"use client";

import { useState } from "react";
import { LanguagePicker } from "@/features/language/LanguagePicker";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { StartText } from "@/features/language/text/PageText";
import { useReaderLanguage } from "@/features/language/useReaderLanguage";
import { PolicySheet } from "@/features/policy/PolicySheet";
import type { PolicyTerms } from "@/features/policy/terms";
import { usePolicy } from "@/features/policy/usePolicy";
import { PitchResult } from "@/features/verdict/PitchResult";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { RecordPitch } from "./RecordPitch";
import { TypePitch } from "./TypePitch";
import { usePitchCheck, type Stage } from "./usePitchCheck";

export function PitchDemo({ example }: Readonly<{ example: PolicyTerms }>) {
  const chosen = usePolicy(example);
  const { stage, checkRecording, checkText, startAgain } = usePitchCheck(
    chosen.terms,
  );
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
        language={languageAfter(stage.transcript)}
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
              onRecorded={checkRecording}
              onSubmit={checkText}
            />
          ) : (
            <Progress stage={stage} text={start} />
          )}
        </div>
        <p className="mt-12 max-w-md">{start.privacy}</p>
      </div>
      <PolicySheet chosen={chosen} language={language} />
    </main>
  );
}

interface GivePitchProps {
  problem: Extract<Stage, { name: "ready" }>["problem"];
  language: LanguageCode;
  /** Undefined while the visitor records instead of typing. */
  typed?: string;
  onType: (pitch?: string) => void;
  onRecorded: (recording: Blob) => void;
  onSubmit: (pitch: string) => void;
}

function GivePitch(props: Readonly<GivePitchProps>) {
  const { problem, language, typed, onType } = props;
  const isTyping = typed !== undefined;
  const { start } = PAGE_TEXT[language];

  return (
    <>
      {isTyping ? (
        <TypePitch
          language={language}
          pitch={typed}
          onChange={onType}
          onSubmit={props.onSubmit}
        />
      ) : (
        <RecordPitch language={language} onRecorded={props.onRecorded} />
      )}
      <Problem name={problem} language={language} />
      <div className="mt-4">
        <Button look="link" onClick={() => onType(isTyping ? undefined : "")}>
          {isTyping ? start.recordInstead : start.typeInstead}
        </Button>
      </div>
    </>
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

interface ProgressProps {
  stage: Extract<Stage, { name: "listening" | "comparing" }>;
  text: StartText;
}

function Progress({ stage, text }: Readonly<ProgressProps>) {
  return (
    <div role="status" className="max-w-xl">
      <p className="text-2xl font-semibold">{text[stage.name]}</p>
      {stage.name === "comparing" && (
        <p className="mt-4 text-2xl text-ballpoint">{stage.transcript}</p>
      )}
    </div>
  );
}
