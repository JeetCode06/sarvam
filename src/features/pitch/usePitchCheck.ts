import { useState } from "react";
import type { PolicyTerms } from "@/features/policy/terms";
import type { CheckedPromise } from "@/features/verdict/types";
import { problemIn, VisitorError } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import {
  DEMO_PATIENCE_MS,
  MAX_CALL_FILE_BYTES,
  MAX_CALL_MINUTES,
  MAX_PITCH_SECONDS,
} from "./limits";
import { useMemory } from "./useMemory";
import { check, transcribe, transcribeCall } from "./pitchApi";
import type { DemoCall } from "./demoCalls";
import { agentAlone, type Heard, type Turn } from "./turns";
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
      isSaved: boolean;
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

async function fetchRecording(address: string): Promise<Blob> {
  const response = await fetch(address).catch(() => null);
  if (!response?.ok) {
    throw new VisitorError("offline");
  }
  return response.blob();
}

/** The demo must work on a day when Sarvam is slow or down. */
async function hearDemoCall({ address, savedTurns }: DemoCall): Promise<Heard> {
  const saved = { turns: savedTurns, isSaved: true };
  const recording = await fetchRecording(address);
  const live = hearCall(recording).then(
    (turns) => ({ turns }),
    () => saved,
  );
  const patience = new Promise<Heard>((resolve) => {
    setTimeout(() => resolve(saved), DEMO_PATIENCE_MS);
  });
  return Promise.race([live, patience]);
}

/** Takes what the agent said, in any form, through to the verdicts. */
export function usePitchCheck() {
  const [stage, setStage] = useState<Stage>({ name: "ready" });
  const { forgetWords, ...memory } = useMemory();

  async function attempt(
    terms: PolicyTerms,
    hear: () => Promise<Heard>,
  ): Promise<void> {
    try {
      const { turns, isSaved = false } = await hear();
      setStage({ name: "comparing", turns });
      const checked = await check(turns, terms);
      setStage({ name: "done", turns, checked, terms, isSaved });
    } catch (error) {
      setStage({ name: "ready", problem: problemIn(error) });
    }
  }

  function checkRecording(recording: Blob, terms: PolicyTerms) {
    setStage({ name: "listening" });
    return attempt(terms, async () => ({ turns: await hearPitch(recording) }));
  }

  function checkCall(recording: Blob, terms: PolicyTerms) {
    setStage({ name: "sorting" });
    return attempt(terms, async () => ({ turns: await hearCall(recording) }));
  }

  function checkDemoCall(call: DemoCall, terms: PolicyTerms) {
    setStage({ name: "sorting" });
    return attempt(terms, () => hearDemoCall(call));
  }

  function startAgain(): void {
    setStage({ name: "ready" });
    forgetWords();
  }

  /** For another policy, when nothing said about this one still holds. */
  function reset(): void {
    startAgain();
    memory.setReceived("");
  }

  return {
    stage,
    ...memory,
    checkText: (text: string, terms: PolicyTerms) =>
      attempt(terms, async () => ({ turns: agentAlone(text) })),
    checkRecording,
    checkCall,
    checkDemoCall,
    startAgain,
    reset,
  };
}

export type PitchCheck = ReturnType<typeof usePitchCheck>;
