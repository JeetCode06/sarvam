import type { CheckedPromise } from "@/features/verdict/types";
import { post } from "@/shared/post";

export async function transcribe(wav: Blob): Promise<string> {
  const body = new FormData();
  body.set("audio", wav, "pitch.wav");
  const { transcript } = await post<{ transcript: string }>(
    "/api/transcribe",
    body,
    "unreadable",
  );
  return transcript;
}

export async function check(transcript: string): Promise<CheckedPromise[]> {
  const { checked } = await post<{ checked: CheckedPromise[] }>(
    "/api/check",
    JSON.stringify({ transcript }),
  );
  return checked;
}
