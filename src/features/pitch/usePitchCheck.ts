import { useState } from "react";
import type { CheckedPromise } from "@/features/verdict/types";
import { VisitorError } from "@/shared/post";
import { check, transcribe } from "./pitchApi";
import { encodeWav, isSilent, readSamples } from "./wav";

export type Stage =
  | { name: "ready"; problem?: string }
  | { name: "listening" }
  | { name: "comparing"; transcript: string }
  | { name: "done"; transcript: string; checked: CheckedPromise[] };

const NOTHING_HEARD =
  "We could not hear any words. Move closer to the microphone and try again.";
const UNREADABLE = "We could not read that recording. Try again.";

async function hearPitch(recording: Blob): Promise<string> {
  const samples = await readSamples(recording).catch(() => {
    throw new VisitorError(UNREADABLE);
  });
  if (isSilent(samples)) {
    throw new VisitorError(NOTHING_HEARD);
  }

  const transcript = await transcribe(encodeWav(samples));
  if (!transcript) {
    throw new VisitorError(NOTHING_HEARD);
  }
  return transcript;
}

function describeProblem(error: unknown): string {
  return error instanceof VisitorError ? error.message : UNREADABLE;
}

/** Takes a pitch from a recording or typed text through to the verdicts. */
export function usePitchCheck() {
  const [stage, setStage] = useState<Stage>({ name: "ready" });

  async function compare(transcript: string): Promise<void> {
    setStage({ name: "comparing", transcript });
    const checked = await check(transcript);
    setStage({ name: "done", transcript, checked });
  }

  async function attempt(work: () => Promise<void>): Promise<void> {
    try {
      await work();
    } catch (error) {
      setStage({ name: "ready", problem: describeProblem(error) });
    }
  }

  return {
    stage,
    checkText: (text: string) => attempt(() => compare(text)),
    checkRecording: (recording: Blob) =>
      attempt(async () => {
        setStage({ name: "listening" });
        await compare(await hearPitch(recording));
      }),
    startAgain: () => setStage({ name: "ready" }),
  };
}
