import { useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyKind } from "@/features/policy/terms";
import { Listen } from "@/features/voice/Listen";
import { StampLink } from "@/shared/Button";
import { CopyButton } from "@/shared/CopyButton";
import { PageHeading } from "@/shared/PageHeading";
import { KindPicker } from "./KindPicker";

/** Before signing: a page to look at, or to show, while the agent talks. */
export function AskMode({ language }: Readonly<{ language: LanguageCode }>) {
  const [kind, setKind] = useState<PolicyKind>("life");
  const text = PAGE_TEXT[language];
  const { ask } = text;
  const message = writeQuestions(kind, language);

  return (
    <main className="mt-8 grid min-h-dvh lg:grid-cols-2">
      <div className="px-6 pt-4 pb-10 sm:px-12 lg:pb-16">
        <KindPicker kind={kind} onChoose={setKind} language={language} />
        <PageHeading>{ask.title}</PageHeading>
        <p className="mt-4 mb-6 max-w-md text-xl">{ask.help}</p>
        <Listen
          key={kind}
          path="/api/read"
          content={{ questions: kind }}
          language={language}
        />
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <StampLink
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          >
            {text.openWhatsApp}
          </StampLink>
          <CopyButton words={message} text={text} />
        </div>
      </div>
      <Questions kind={kind} language={language} />
    </main>
  );
}

interface QuestionsProps {
  kind: PolicyKind;
  language: LanguageCode;
}

/** Large enough to read across a table. */
function Questions({ kind, language }: Readonly<QuestionsProps>) {
  const { ask, choices } = PAGE_TEXT[language];
  return (
    <div className="sheet px-6 py-10 sm:px-12 lg:pb-16">
      <ol className="border-t-2 border-ink">
        {ask.questions[kind].map((question) => (
          <li
            key={question}
            className="border-b border-ink/30 py-5 text-2xl sm:text-3xl"
          >
            {question}
          </li>
        ))}
      </ol>
      <p className="mt-6 text-2xl font-semibold">{ask.paper[kind]}</p>
      <p className="mt-10 text-xl">
        {ask.next}{" "}
        <a
          href="#own"
          className="font-semibold underline underline-offset-4 hover:decoration-2"
        >
          {choices.own.open}
        </a>
      </p>
    </div>
  );
}

function writeQuestions(kind: PolicyKind, language: LanguageCode): string {
  const { ask } = PAGE_TEXT[language];
  const list = ask.questions[kind].map(
    (question, index) => `${index + 1}. ${question}`,
  );
  return [ask.opening, list.join("\n"), ask.paper[kind]].join("\n\n");
}
