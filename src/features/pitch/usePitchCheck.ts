import { useState } from "react";
import type { PolicyTerms } from "@/features/policy/terms";
import type { CheckedPromise } from "@/features/verdict/types";
import { problemIn, VisitorError } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import { check, transcribe } from "./pitchApi";
import { encodeWav, isSilent, readSamples } from "./wav";

export type Stage =
  | { name: "ready"; problem?: ProblemName }
  | { name: "listening" }
  | { name: "comparing"; transcript: string }
  | {
      name: "done";
      transcript: string;
      checked: CheckedPromise[];
      /** The policy it was checked against, in case the visitor changes it. */
      terms: PolicyTerms;
    };

async function hearPitch(recording: Blob): Promise<string> {
  const samples = await readSamples(recording).catch(() => {
    throw new VisitorError("unreadable");
  });
  if (isSilent(samples)) {
    throw new VisitorError("nothingHeard");
  }

  const transcript = await transcribe(encodeWav(samples));
  if (!transcript) {
    throw new VisitorError("nothingHeard");
  }
  return transcript;
}

/** Takes a pitch from a recording or typed text through to the verdicts. */
export function usePitchCheck(terms: PolicyTerms) {
  const [stage, setStage] = useState<Stage>({ name: "ready" });

  async function compare(transcript: string): Promise<void> {
    setStage({ name: "comparing", transcript });
    const checked = await check(transcript, terms);
    setStage({ name: "done", transcript, checked, terms });
  }

  async function attempt(work: () => Promise<void>): Promise<void> {
    try {
      await work();
    } catch (error) {
      setStage({ name: "ready", problem: problemIn(error) });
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
