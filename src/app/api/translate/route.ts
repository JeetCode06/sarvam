import { readTranslateRequest } from "@/server/readRequest";
import { respond } from "@/server/respond";
import { createSarvamClient } from "@/server/sarvam/client";
import { translate } from "@/server/sarvam/translateLines";

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const { language, lines } = await readTranslateRequest(request);
    const client = createSarvamClient();
    const target = { language, style: "everyday" } as const;
    return {
      lines: await Promise.all(
        lines.map((line) => translate(client, line, target)),
      ),
    };
  });
}
