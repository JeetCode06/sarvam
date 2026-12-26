import type { PolicyTerms } from "@/features/policy/terms";
import type { CheckedPromise } from "@/features/verdict/types";
import { post } from "@/shared/post";
import type { Turn } from "./turns";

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

export async function transcribeCall(wav: Blob): Promise<Turn[]> {
  const body = new FormData();
  body.set("audio", wav, "call.wav");
  const { turns } = await post<{ turns: Turn[] }>(
    "/api/call",
    body,
    "unreadable",
  );
  return turns;
}

export async function check(
  turns: Turn[],
  terms: PolicyTerms,
): Promise<CheckedPromise[]> {
  const { checked } = await post<{ checked: CheckedPromise[] }>(
    "/api/check",
    JSON.stringify({ turns, terms }),
  );
  return checked;
}
