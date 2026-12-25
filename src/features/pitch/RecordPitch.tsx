import { Button } from "@/shared/Button";
import { MAX_PITCH_SECONDS } from "./limits";
import { Problem } from "@/shared/Problem";
import { useRecorder } from "./useRecorder";

interface RecordPitchProps {
  onRecorded: (recording: Blob) => void;
}

export function RecordPitch({ onRecorded }: Readonly<RecordPitchProps>) {
  const { status, secondsLeft, problem, start, stop } = useRecorder(onRecorded);

  if (status === "recording") {
    return (
      <div>
        <Button onClick={stop}>Stop and check</Button>
        <TimeLine secondsLeft={secondsLeft} />
      </div>
    );
  }

  return (
    <div>
      <Button onClick={start} disabled={status === "asking"}>
        {status === "asking" ? "Allow the microphone" : "Record your pitch"}
      </Button>
      <Problem message={problem} />
    </div>
  );
}

/** A pen line that grows as the time runs out. */
function TimeLine({ secondsLeft }: Readonly<{ secondsLeft: number }>) {
  const shareUsed = 1 - secondsLeft / MAX_PITCH_SECONDS;
  return (
    <div className="mt-6 max-w-md">
      <div className="h-1 bg-paper">
        <div
          className="h-full origin-left bg-ballpoint transition-transform duration-1000 ease-linear"
          style={{ transform: `scaleX(${shareUsed})` }}
        />
      </div>
      <p className="mt-2 text-lg tabular-nums">
        Recording. {secondsLeft} seconds left.
      </p>
    </div>
  );
}
