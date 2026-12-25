import { z } from "zod";
import {
  MAX_AUDIO_BYTES,
  MAX_TRANSCRIPT_LENGTH,
} from "@/features/pitch/limits";
import type { PitchAudio } from "./sarvam/transcribePitch";

/** The visitor sent something we cannot use. The message is shown to them. */
export class BadRequestError extends Error {}

const transcriptSchema = z.object({
  transcript: z.string().trim().min(1).max(MAX_TRANSCRIPT_LENGTH),
});

export async function readAudio(request: Request): Promise<PitchAudio> {
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");

  if (!(audio instanceof File) || !audio.type.startsWith("audio/")) {
    throw new BadRequestError("Send a recording of the pitch.");
  }
  if (audio.size === 0) {
    throw new BadRequestError("The recording is empty. Try again.");
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    throw new BadRequestError("The recording is too long.");
  }

  return {
    data: new Uint8Array(await audio.arrayBuffer()),
    filename: audio.name,
    contentType: audio.type,
  };
}

export async function readTranscript(request: Request): Promise<string> {
  const body: unknown = await request.json().catch(() => null);
  const result = transcriptSchema.safeParse(body);
  if (!result.success) {
    throw new BadRequestError(
      `Send a pitch of 1 to ${MAX_TRANSCRIPT_LENGTH} characters.`,
    );
  }
  return result.data.transcript;
}
