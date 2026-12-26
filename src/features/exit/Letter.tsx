import { useId, useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { StampLink } from "@/shared/Button";
import { CopyButton } from "@/shared/CopyButton";
import { writeLetter, type LetterFacts } from "./writeLetter";

/** Insurers in every state can read it. The visitor gets it in both. */
const INSURER_LANGUAGE = "en-IN";

interface LetterProps {
  facts: LetterFacts;
  language: LanguageCode;
}

export function Letter({ facts, language }: Readonly<LetterProps>) {
  const [letter, setLetter] = useState(() =>
    writeLetter(facts, INSURER_LANGUAGE),
  );
  const id = useId();
  const text = PAGE_TEXT[language];
  const { subject } = PAGE_TEXT[INSURER_LANGUAGE].exit.letter;
  const email = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter)}`;

  return (
    <div className="mt-8">
      {language !== INSURER_LANGUAGE && (
        <details className="mb-5 text-lg">
          <summary className="cursor-pointer py-2">{text.exit.readIt}</summary>
          <p className="mt-2 text-xl whitespace-pre-line">
            {writeLetter(facts, language)}
          </p>
        </details>
      )}
      <label htmlFor={id} className="text-lg">
        {text.exit.edit}
      </label>
      <textarea
        id={id}
        lang={INSURER_LANGUAGE}
        rows={24}
        value={letter}
        onChange={({ target }) => setLetter(target.value)}
        className="mt-2 mb-5 block w-full border-2 border-ink bg-paper p-4 text-xl text-ballpoint"
      />
      <div className="flex flex-wrap items-center gap-6">
        <StampLink href={email}>{text.exit.email}</StampLink>
        <CopyButton words={letter} text={text} />
      </div>
    </div>
  );
}
