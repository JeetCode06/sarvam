import { MAX_CALL_BYTES } from "@/features/pitch/limits";
import { hearCall } from "@/server/hearCall";
import { readAudio } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";

/** Sarvam works through the recording in the background, so we wait for it. */
export const maxDuration = 120;

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const audio = await readAudio(request, MAX_CALL_BYTES);
    return { turns: await hearCall(createSarvamClient(), audio) };
  });
}
