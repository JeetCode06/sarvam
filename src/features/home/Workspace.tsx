import type { ReactNode } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Progress } from "@/features/pitch/Progress";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { PolicySource, type FindPage } from "@/features/policy/policySource";
import { PitchResult } from "@/features/verdict/PitchResult";

interface WorkspaceProps {
  check: PitchCheck;
  /** Opens a page of the policy that the promises are checked against. */
  findPage: FindPage;
  language: LanguageCode;
  /** The page to work on, until there is something to check. */
  children: ReactNode;
}

/** The page itself, then the wait, then the result. */
export function Workspace(props: Readonly<WorkspaceProps>) {
  const { check, findPage, language, children } = props;
  const { stage } = check;

  if (stage.name === "done") {
    return (
      <PolicySource value={findPage}>
        <PitchResult
          {...stage}
          received={check.received}
          onReceive={check.setReceived}
          onStartAgain={check.startAgain}
          language={language}
        />
      </PolicySource>
    );
  }
  if (stage.name !== "ready") {
    return <Progress stage={stage} language={language} />;
  }
  return (
    <main>
      <PolicySource value={findPage}>{children}</PolicySource>
      <p className="max-w-2xl px-6 py-8 sm:px-12">
        {PAGE_TEXT[language].start.privacy}
      </p>
    </main>
  );
}
