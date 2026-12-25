import { readMessageRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { writeMessage } from "@/server/sarvam/writeMessage";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const wanted = await readMessageRequest(request);
    return { message: await writeMessage(createSarvamClient(), wanted) };
  });
}
