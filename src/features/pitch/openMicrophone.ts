const PROBLEMS: Record<string, string> = {
  NotAllowedError:
    "The microphone is blocked. Allow it in your browser's site settings, or type the pitch instead.",
  NotFoundError: "We found no microphone. You can type the pitch instead.",
  NotReadableError:
    "Another app is using the microphone. Close it, or type the pitch instead.",
};

const UNAVAILABLE =
  "This browser cannot record here. You can type the pitch instead.";

export async function openMicrophone(): Promise<MediaRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1 },
  });
  return new MediaRecorder(stream);
}

export function closeMicrophone(recorder: MediaRecorder | null): void {
  recorder?.stream.getTracks().forEach((track) => track.stop());
}

export function describeMicrophoneProblem(error: unknown): string {
  return error instanceof DOMException
    ? (PROBLEMS[error.name] ?? UNAVAILABLE)
    : UNAVAILABLE;
}
