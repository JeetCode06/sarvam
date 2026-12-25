import { useEffect, useRef, useState } from "react";
import {
  closeMicrophone,
  microphoneProblem,
  openMicrophone,
} from "./openMicrophone";
import type { ProblemName } from "@/shared/problems";
import { useCountdown } from "./useCountdown";

type Status = "idle" | "asking" | "recording";

/** Records from the microphone and stops by itself when time runs out. */
export function useRecorder(onRecorded: (recording: Blob) => void) {
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState<ProblemName>();
  const recorder = useRef<MediaRecorder>(null);
  const hasLeft = useRef(false);
  const { secondsLeft, restart } = useCountdown(status === "recording");

  useEffect(() => {
    if (secondsLeft === 0) {
      stop(recorder);
    }
  }, [secondsLeft]);

  // Leaving, or switching to typing, turns the microphone off and sends nothing.
  useEffect(() => {
    hasLeft.current = false;
    return () => {
      hasLeft.current = true;
      closeMicrophone(recorder.current);
    };
  }, []);

  function finish(recording: Blob): void {
    closeMicrophone(recorder.current);
    recorder.current = null;
    if (!hasLeft.current) {
      setStatus("idle");
      onRecorded(recording);
    }
  }

  async function start(): Promise<void> {
    setStatus("asking");
    setProblem(undefined);
    restart();
    try {
      recorder.current = await openMicrophone();
      if (hasLeft.current) {
        closeMicrophone(recorder.current);
        return;
      }
      recorder.current.ondataavailable = ({ data }) => finish(data);
      recorder.current.start();
      setStatus("recording");
    } catch (error) {
      setStatus("idle");
      setProblem(microphoneProblem(error));
    }
  }

  return { status, secondsLeft, problem, start, stop: () => stop(recorder) };
}

function stop({ current }: { current: MediaRecorder | null }): void {
  // Stopping twice throws, for example on a double tap.
  if (current?.state === "recording") {
    current.stop();
  }
}
