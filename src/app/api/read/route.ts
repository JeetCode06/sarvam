import { readAloud } from "@/server/readAloud";
import { readReadAloudRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";

export async function POST(request: Request): Promise<Response> {
  return respond(async () =>
    readAloud(createSarvamClient(), await readReadAloudRequest(request)),
  );
}
