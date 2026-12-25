import { describePolicy } from "@/features/policy/describePolicy";
import { readSpeakRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { speakReport } from "@/server/speakReport";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const { terms, ...wanted } = await readSpeakRequest(request);
    return speakReport(createSarvamClient(), wanted, describePolicy(terms));
  });
}
