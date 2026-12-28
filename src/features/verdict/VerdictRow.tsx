import type { CSSProperties } from "react";
import {
  guessLanguage,
  toWebTag,
  type LanguageCode,
} from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { PolicyLine } from "@/features/policy/PolicyLine";
import { groupDigits } from "@/shared/groupDigits";
import type { CheckedPromise, Verdict } from "./types";

const MARKS: Record<Verdict, string> = {
  matches: "✓",
  contradicts: "✗",
  not_in_paper: "–",
  not_sure: "?",
};

interface VerdictRowProps {
  checked: CheckedPromise;
  position: number;
  language: LanguageCode;
  /** What the customer had just said, if this comes from a conversation. */
  question?: string;
  /** Left out when the reader knows the agent's language. */
  meaning?: string;
}

export function VerdictRow(props: Readonly<VerdictRowProps>) {
  const { checked, position, language, question, meaning } = props;
  const isWrong = checked.verdict === "contradicts";

  return (
    <li
      className="grid border-t border-ink/30 lg:grid-cols-2"
      style={{ "--row": position } as CSSProperties}
    >
      <div className="px-6 py-7 sm:px-12">
        {question && (
          <p className="mb-3 max-w-prose text-lg">
            <span className="font-semibold">
              {PAGE_TEXT[language].call.customer}:
            </span>{" "}
            <span lang={toWebTag(guessLanguage(question))}>{question}</span>
          </p>
        )}
        <blockquote
          lang={toWebTag(guessLanguage(checked.promise.quote))}
          className="text-2xl text-ballpoint"
        >
          <span className={isWrong ? "struck" : undefined}>
            {groupDigits(checked.promise.quote)}
          </span>
        </blockquote>
        {meaning && (
          <p className="mt-3 max-w-prose text-lg">{groupDigits(meaning)}</p>
        )}
      </div>
      <PaperSide checked={checked} language={language} />
    </li>
  );
}

function PaperSide({
  checked: { verdict, facts },
  language,
}: Readonly<Pick<VerdictRowProps, "checked" | "language">>) {
  const isWrong = verdict === "contradicts";
  const text = PAGE_TEXT[language];
  const help: Partial<Record<Verdict, string>> = {
    not_in_paper: text.askInWriting,
    not_sure: text.readYourself,
  };

  return (
    <div className="sheet px-6 py-7 sm:px-12">
      <h3
        className={`flex gap-3 text-2xl font-semibold ${isWrong ? "text-correction" : ""}`}
      >
        <span aria-hidden="true" className="w-5 shrink-0">
          {MARKS[verdict]}
        </span>
        {text.verdicts[verdict]}
      </h3>
      <div className="mt-3 space-y-3 pl-8">
        {facts.map((fact) => (
          <PolicyLine
            key={fact.id}
            fact={fact}
            language={language}
            isLit={isWrong}
          />
        ))}
        {help[verdict] && <p className="text-lg">{help[verdict]}</p>}
      </div>
    </div>
  );
}
