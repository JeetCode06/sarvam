import type { CheckedPromise } from "@/features/verdict/types";

/** A failure whose message is written for the visitor. */
export class PitchError extends Error {}

const TOO_MANY_REQUESTS = 429;

export async function transcribe(wav: Blob): Promise<string> {
  const body = new FormData();
  body.set("audio", wav, "pitch.wav");
  const { transcript } = await post<{ transcript: string }>(
    "/api/transcribe",
    body,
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

async function post<Reply>(path: string, body: BodyInit): Promise<Reply> {
  const response = await fetch(path, { method: "POST", body }).catch(() => {
    throw new PitchError(
      "We could not reach the server. Check your internet connection.",
    );
  });
  // The host's own error pages are not JSON.
  const reply: unknown = await response.json().catch(() => null);

  if (!response.ok || reply === null) {
    throw new PitchError(readError(reply, response.status));
  }
  return reply as Reply;
}

function readError(reply: unknown, status: number): string {
  if (reply && typeof reply === "object" && "error" in reply) {
    return String(reply.error);
  }
  return status === TOO_MANY_REQUESTS
    ? "That was a lot of tries. Wait a few minutes and try again."
    : "Something went wrong on our side. Try again.";
}
