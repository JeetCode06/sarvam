import type { ReactNode } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Progress } from "@/features/pitch/Progress";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { Problem } from "@/shared/Problem";
import { PitchResult } from "@/features/verdict/PitchResult";

interface WorkspaceProps {
  check: PitchCheck;
  language: LanguageCode;
  policy: ReactNode;
  /** On a phone, puts the policy above the agent's side. */
  isPolicyFirst?: boolean;
  /** Everything about what the agent said. */
  children: ReactNode;
}

/** The agent on the pink side, the policy on the white one, then the result. */
export function Workspace(props: Readonly<WorkspaceProps>) {
  const { check, language, policy, isPolicyFirst, children } = props;
  const { stage, startAgain } = check;

  if (stage.name === "done") {
    return (
      <PitchResult {...stage} language={language} onStartAgain={startAgain} />
    );
  }

  return (
    <main className="mt-8 grid min-h-dvh lg:grid-cols-2">
      {isPolicyFirst && policy}
      <div className="px-6 pt-4 pb-10 sm:px-12 lg:order-first lg:pb-16">
        {stage.name === "ready" ? (
          <>
            {children}
            <Problem name={stage.problem} language={language} />
          </>
        ) : (
          <Progress stage={stage} language={language} />
        )}
        <p className="mt-12 max-w-md">{PAGE_TEXT[language].start.privacy}</p>
      </div>
      {!isPolicyFirst && policy}
    </main>
  );
}
