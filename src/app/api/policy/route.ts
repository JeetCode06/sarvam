import { BadRequestError } from "@/server/BadRequestError";
import { readPolicyFiles } from "@/server/readPolicyFiles";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { readPolicy } from "@/server/sarvam/readPolicy";

/** Seconds. Reading eight pages takes far less, but the queue can be long. */
export const maxDuration = 120;

const NO_TERMS_FOUND = 422;

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const files = await readPolicyFiles(request);
    const terms = await readPolicy(createSarvamClient(), files);
    if (!terms) {
      throw new BadRequestError("This is not a policy.", NO_TERMS_FOUND);
    }
    return { terms };
  });
}
