import { surakshaPlus } from "@fixtures/surakshaPlus";
import { readSpeakRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { speakReport } from "@/server/speakReport";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const wanted = await readSpeakRequest(request);
    return speakReport(createSarvamClient(), wanted, surakshaPlus);
  });
}
