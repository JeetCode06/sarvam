import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { kindOf, type PolicyTerms } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import { RecordPitch } from "./RecordPitch";
import { TypePitch } from "./TypePitch";
import type { PitchCheck } from "./usePitchCheck";

interface GivePitchProps {
  check: PitchCheck;
  terms: PolicyTerms;
  language: LanguageCode;
}

/** Says or types what the agent said, for anyone without a recording. */
export function GivePitch({
  check,
  terms,
  language,
}: Readonly<GivePitchProps>) {
  const { typed, setTyped } = check;
  const isTyping = typed !== undefined;
  const { start } = PAGE_TEXT[language];

  return (
    <>
      {isTyping ? (
        <TypePitch
          language={language}
          kind={kindOf(terms)}
          pitch={typed}
          onChange={setTyped}
          onSubmit={(pitch) => check.checkText(pitch, terms)}
        />
      ) : (
        <RecordPitch
          language={language}
          onRecorded={(recording) => check.checkRecording(recording, terms)}
        />
      )}
      <div className="mt-4">
        <Button look="link" onClick={() => setTyped(isTyping ? undefined : "")}>
          {isTyping ? start.recordInstead : start.typeInstead}
        </Button>
      </div>
    </>
  );
}
