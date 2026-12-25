import type { ProblemName } from "@/shared/problems";

const PROBLEMS: Record<string, ProblemName> = {
  NotAllowedError: "microphoneBlocked",
  NotFoundError: "noMicrophone",
  NotReadableError: "microphoneBusy",
};

export async function openMicrophone(): Promise<MediaRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1 },
  });
  return new MediaRecorder(stream);
}

export function closeMicrophone(recorder: MediaRecorder | null): void {
  recorder?.stream.getTracks().forEach((track) => track.stop());
}

export function microphoneProblem(error: unknown): ProblemName {
  const name = error instanceof DOMException ? error.name : "";
  return PROBLEMS[name] ?? "cannotRecord";
}
