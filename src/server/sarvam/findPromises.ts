import { SarvamAIError, type SarvamAI, type SarvamAIClient } from "sarvamai";
import { z } from "zod";
import { joinWords, type Turn } from "@/features/pitch/turns";
import type { PolicyKind } from "@/features/policy/terms";
import type { SpokenItem } from "@/features/verdict/types";
import { instructionsFor, replySchemaFor } from "./promiseInstructions";

/**
 * Chosen by running fixtures/accuracyCases.ts and the long example pitches.
 * Sarvam 105B often misread "fifteen lakh".
 */
const MODEL = "deepseekv4.1-flash-1214";
/**
 * Has a limit of its own, so it can answer when the first is full. It did as
 * well on the short statements, but leaves more out of a long pitch.
 */
const SPARE_MODEL = "deepseekv4.1-flash-1017-interactive";

type Request = SarvamAI.CreateChatCompletionV2Request & { stream?: false };

const MAX_TOKENS = 4096;
const TOO_MANY_REQUESTS = 429;
const SERVER_ERROR = 500;

export async function findPromises(
  client: Pick<SarvamAIClient, "chat">,
  turns: Turn[],
  kind: PolicyKind,
): Promise<SpokenItem[]> {
  const isCall = turns.some(({ isAgent }) => !isAgent);
  const replySchema = replySchemaFor(kind);
  const transcript = isCall ? nameSpeakers(turns) : joinWords(turns);
  const request: Omit<Request, "model"> = {
    temperature: 0,
    max_tokens: MAX_TOKENS,
    reasoning_effort: "none",
    messages: [
      { role: "system", content: instructionsFor(kind, isCall) },
      { role: "user", content: `<transcript>\n${transcript}\n</transcript>` },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "agent_promises",
        strict: true,
        schema: z.toJSONSchema(replySchema),
      },
    },
  };

  const { choices } = await ask(client, request);
  const [choice] = choices;
  if (!choice?.message.content || choice.finish_reason === "length") {
    throw new Error("Sarvam gave no complete answer while finding promises.");
  }
  return replySchema.parse(JSON.parse(choice.message.content)).promises;
}

/** Goes straight to the spare model instead of waiting for the first one. */
async function ask(
  { chat }: Pick<SarvamAIClient, "chat">,
  request: Omit<Request, "model">,
): Promise<SarvamAI.CreateChatCompletionV2Response> {
  try {
    return await chat.completionsV2(
      { ...request, model: MODEL },
      { maxRetries: 0 },
    );
  } catch (error) {
    if (!isUnavailable(error)) {
      throw error;
    }
    return await chat.completionsV2({ ...request, model: SPARE_MODEL });
  }
}

/** Too many requests, or trouble on Sarvam's side. */
const isUnavailable = (error: unknown): boolean =>
  error instanceof SarvamAIError &&
  error.statusCode !== undefined &&
  (error.statusCode === TOO_MANY_REQUESTS || error.statusCode >= SERVER_ERROR);

const nameSpeakers = (turns: Turn[]) =>
  turns
    .map(({ isAgent, text }) => `${isAgent ? "Agent" : "Customer"}: ${text}`)
    .join("\n");
