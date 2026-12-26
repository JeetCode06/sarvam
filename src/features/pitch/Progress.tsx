import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Transcript } from "./Transcript";
import type { Stage } from "./usePitchCheck";

interface ProgressProps {
  stage: Extract<Stage, { name: "listening" | "sorting" | "comparing" }>;
  language: LanguageCode;
}

export function Progress({ stage, language }: Readonly<ProgressProps>) {
  const { start, call } = PAGE_TEXT[language];
  return (
    <div role="status" className="max-w-xl">
      <p className="text-2xl font-semibold">
        {stage.name === "sorting" ? call.sorting : start[stage.name]}
      </p>
      {stage.name === "comparing" && (
        <div className="mt-4 text-2xl">
          <Transcript turns={stage.turns} language={language} />
        </div>
      )}
    </div>
  );
}
