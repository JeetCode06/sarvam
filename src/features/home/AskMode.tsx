import { useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { answerQuestions } from "@/features/plans/answerQuestions";
import { PlanPicker } from "@/features/plans/PlanPicker";
import { PlanSource } from "@/features/plans/PlanSource";
import { findPlan, type PlanId } from "@/features/plans/publicPlans";
import type { PolicyKind } from "@/features/policy/terms";
import { Listen } from "@/features/voice/Listen";
import { StampLink } from "@/shared/Button";
import { CopyButton } from "@/shared/CopyButton";
import { PageHeading } from "@/shared/PageHeading";
import { KindPicker } from "./KindPicker";

/** Before signing: a page to look at, or to show, while the agent talks. */
export function AskMode({ language }: Readonly<{ language: LanguageCode }>) {
  const [kind, setKind] = useState<PolicyKind>("life");
  const [lifePlan, setLifePlan] = useState<PlanId>();
  const plan = kind === "life" ? lifePlan : undefined;
  const text = PAGE_TEXT[language];
  const { ask } = text;
  const message = writeQuestions(kind, language);

  // On a phone the questions come before the ways to send them.
  return (
    <main className="mt-2 grid lg:min-h-dvh lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
      <div className="px-6 pt-6 pb-6 sm:px-12">
        <KindPicker kind={kind} onChoose={setKind} language={language} />
        <PageHeading>{ask.title}</PageHeading>
        <p className="mt-4 max-w-md text-xl">{ask.help}</p>
        {kind === "life" && (
          <PlanPicker plan={plan} onChoose={setLifePlan} language={language} />
        )}
      </div>
      <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <Questions kind={kind} plan={plan} language={language} />
      </div>
      <div className="px-6 pt-8 pb-10 sm:px-12 lg:pt-2">
        <Listen
          key={plan ?? kind}
          path="/api/read"
          content={plan ? { plan } : { questions: kind }}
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
    </main>
  );
}

interface QuestionsProps {
  kind: PolicyKind;
  /** With one, the insurer's own answers are shown too. */
  plan?: PlanId;
  language: LanguageCode;
}

/** Large enough to read across a table. */
function Questions({ kind, plan, language }: Readonly<QuestionsProps>) {
  const { ask, choices } = PAGE_TEXT[language];
  const answers = plan ? answerQuestions(findPlan(plan), language) : [];
  return (
    <div className="sheet h-full px-6 py-8 sm:px-12 lg:pb-16">
      {plan && (
        <h2 className="mb-5 text-4xl font-bold">{findPlan(plan).name}</h2>
      )}
      <ol className="border-t-2 border-ink">
        {ask.questions[kind].map((question, position) => (
          <li
            key={question}
            className="border-b border-ink/30 py-4 text-2xl sm:py-5"
          >
            <p className={plan ? "text-lg" : "sm:text-3xl"}>{question}</p>
            {answers[position] && (
              <p className="mt-1 font-semibold">{answers[position]}</p>
            )}
          </li>
        ))}
      </ol>
      {plan && <PlanSource plan={plan} language={language} />}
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
