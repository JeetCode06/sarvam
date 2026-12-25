import { readAudio } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { transcribePitch } from "@/server/sarvam/transcribePitch";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const audio = await readAudio(request);
    return { transcript: await transcribePitch(createSarvamClient(), audio) };
  });
}
