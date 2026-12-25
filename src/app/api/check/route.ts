import { surakshaPlus } from "@fixtures/surakshaPlus";
import { checkPitch } from "@/server/checkPitch";
import { readTranscript } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const transcript = await readTranscript(request);
    const { checked } = await checkPitch(
      createSarvamClient(),
      transcript,
      surakshaPlus,
    );
    return { checked };
  });
}
