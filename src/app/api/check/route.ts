import { describePolicy } from "@/features/policy/describePolicy";
import { checkPitch } from "@/server/checkPitch";
import { readCheckRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const { turns, terms } = await readCheckRequest(request);
    const { checked } = await checkPitch(
      createSarvamClient(),
      turns,
      describePolicy(terms),
    );
    return { checked };
  });
}
