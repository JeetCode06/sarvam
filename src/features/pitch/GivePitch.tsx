import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import type { ProblemName } from "@/shared/problems";
import { RecordPitch } from "./RecordPitch";
import { TypePitch } from "./TypePitch";
import { UploadCall } from "./UploadCall";

interface GivePitchProps {
  problem?: ProblemName;
  language: LanguageCode;
  /** Undefined while the visitor records instead of typing. */
  typed?: string;
  onType: (pitch?: string) => void;
  onRecorded: (recording: Blob) => void;
  onSubmit: (pitch: string) => void;
  onPickCall: (recording: Blob) => void;
}

/** The three ways to tell us what the agent said. */
export function GivePitch(props: Readonly<GivePitchProps>) {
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
      <UploadCall language={language} onPick={props.onPickCall} />
    </>
  );
}
