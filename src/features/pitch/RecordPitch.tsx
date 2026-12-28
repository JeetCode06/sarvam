import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Button } from "@/shared/Button";
import { MAX_PITCH_SECONDS } from "./limits";
import { Problem } from "@/shared/Problem";
import { useRecorder } from "./useRecorder";

interface RecordPitchProps {
  language: LanguageCode;
  onRecorded: (recording: Blob) => void;
}

export function RecordPitch({
  language,
  onRecorded,
}: Readonly<RecordPitchProps>) {
  const { status, secondsLeft, problem, start, stop } = useRecorder(onRecorded);
  const { start: text } = PAGE_TEXT[language];

  if (status === "recording") {
    return (
      <div>
        <Button onClick={stop}>{text.stop}</Button>
        <TimeLine
          secondsLeft={secondsLeft}
          label={text.secondsLeft(secondsLeft)}
        />
      </div>
    );
  }

  return (
    <div>
      <Button icon="microphone" onClick={start} disabled={status === "asking"}>
        {status === "asking" ? text.allowMicrophone : text.record}
      </Button>
      <Problem name={problem} language={language} />
    </div>
  );
}

interface TimeLineProps {
  secondsLeft: number;
  label: string;
}

/** A pen line that grows as the time runs out. */
function TimeLine({ secondsLeft, label }: Readonly<TimeLineProps>) {
  const shareUsed = 1 - secondsLeft / MAX_PITCH_SECONDS;
  return (
    <div className="mt-6 max-w-md">
      <div className="h-1 bg-paper">
        <div
          className="h-full origin-left bg-ballpoint transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${shareUsed})` }}
        />
      </div>
      <p className="mt-2 text-lg tabular-nums">{label}</p>
    </div>
  );
}
