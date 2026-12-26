import { useState } from "react";
import type { PolicyTerms } from "@/features/policy/terms";
import type { CheckedPromise } from "@/features/verdict/types";
import { problemIn, VisitorError } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import {
  MAX_CALL_FILE_BYTES,
  MAX_CALL_MINUTES,
  MAX_PITCH_SECONDS,
} from "./limits";
import { check, transcribe, transcribeCall } from "./pitchApi";
import { agentAlone, type Turn } from "./turns";
import {
  encodeCall,
  encodeWav,
  isSilent,
  readSamples,
  SAMPLE_RATE,
} from "./wav";

export type Stage =
  | { name: "ready"; problem?: ProblemName }
  | { name: "listening" }
  | { name: "sorting" }
  | { name: "comparing"; turns: Turn[] }
  | {
      name: "done";
      turns: Turn[];
      checked: CheckedPromise[];
      /** The policy it was checked against, in case the visitor changes it. */
      terms: PolicyTerms;
    };

async function openRecording(recording: Blob): Promise<Float32Array> {
  const samples = await readSamples(recording).catch(() => {
    throw new VisitorError("unreadable");
  });
  if (isSilent(samples)) {
    throw new VisitorError("nothingHeard");
  }
  return samples;
}

async function hearPitch(recording: Blob): Promise<Turn[]> {
  const samples = await openRecording(recording);
  const transcript = await transcribe(
    encodeWav(samples.slice(0, MAX_PITCH_SECONDS * SAMPLE_RATE)),
  );
  if (!transcript) {
    throw new VisitorError("nothingHeard");
  }
  return agentAlone(transcript);
}

async function hearCall(recording: Blob): Promise<Turn[]> {
  if (recording.size > MAX_CALL_FILE_BYTES) {
    throw new VisitorError("callTooLong");
  }
  const samples = await openRecording(recording);
  if (samples.length > MAX_CALL_MINUTES * 60 * SAMPLE_RATE) {
    throw new VisitorError("callTooLong");
  }

  const turns = await transcribeCall(encodeCall(samples));
  if (turns.length === 0) {
    throw new VisitorError("nothingHeard");
  }
  return turns;
}

/** Takes a pitch from a recording or typed text through to the verdicts. */
export function usePitchCheck(terms: PolicyTerms) {
  const [stage, setStage] = useState<Stage>({ name: "ready" });

  async function compare(turns: Turn[]): Promise<void> {
    setStage({ name: "comparing", turns });
    const checked = await check(turns, terms);
    setStage({ name: "done", turns, checked, terms });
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
    checkText: (text: string) => attempt(() => compare(agentAlone(text))),
    checkRecording: (recording: Blob) =>
      attempt(async () => {
        setStage({ name: "listening" });
        await compare(await hearPitch(recording));
      }),
    checkCall: (recording: Blob) =>
      attempt(async () => {
        setStage({ name: "sorting" });
        await compare(await hearCall(recording));
      }),
    startAgain: () => setStage({ name: "ready" }),
  };
}
