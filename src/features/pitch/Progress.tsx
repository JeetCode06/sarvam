import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { PageHeading } from "@/shared/PageHeading";
import { PenLine } from "@/shared/PenLine";
import { Transcript } from "./Transcript";
import type { Stage } from "./usePitchCheck";

interface ProgressProps {
  stage: Extract<Stage, { name: "listening" | "sorting" | "comparing" }>;
  language: LanguageCode;
}

/** A page of its own, so that nobody has to look for a sign of life. */
export function Progress({ stage, language }: Readonly<ProgressProps>) {
  const { start, call } = PAGE_TEXT[language];
  return (
    <main className="px-6 pt-12 pb-16 sm:px-12">
      <div role="status">
        <PageHeading>
          {stage.name === "sorting" ? call.sorting : start[stage.name]}
        </PageHeading>
        <PenLine />
      </div>
      {stage.name === "comparing" && (
        <div className="mt-8 max-w-xl text-2xl">
          <Transcript turns={stage.turns} language={language} />
        </div>
      )}
    </main>
  );
}
