import { z } from "zod";
import {
  MAX_AUDIO_BYTES,
  MAX_TRANSCRIPT_LENGTH,
  MAX_TURNS,
} from "@/features/pitch/limits";
import { joinWords, type Turn } from "@/features/pitch/turns";
import type { MessageRequest } from "@/features/message/types";
import { VERDICTS } from "@/features/verdict/types";
import { LANGUAGE_CODES, SPEECH_STYLES } from "@/features/language/languages";
import { POLICY_KINDS, type PolicyTerms } from "@/features/policy/terms";
import type { SpeakRequest } from "@/features/voice/writeScript";
import { BadRequestError } from "./BadRequestError";
import { termsSchema } from "./termsSchema";
import { PLAN_IDS } from "@/features/plans/publicPlans";
import type { ReadAloudRequest } from "./readAloud";
import type { PitchAudio } from "./sarvam/transcribePitch";

const checkSchema = z.object({
  terms: termsSchema,
  turns: z
    .array(z.object({ isAgent: z.boolean(), text: z.string().trim().min(1) }))
    .min(1)
    .max(MAX_TURNS)
    .refine((turns) => joinWords(turns).length <= MAX_TRANSCRIPT_LENGTH),
});

const MAX_FINDINGS = 40;
const MAX_MEANING_LENGTH = 500;
const factIdsSchema = z.array(z.string().max(50)).max(MAX_FINDINGS);

const speakSchema = z.object({
  language: z.enum(LANGUAGE_CODES),
  style: z.enum(SPEECH_STYLES),
  terms: termsSchema,
  report: z.object({
    findings: z
      .array(
        z.object({
          verdict: z.enum(VERDICTS),
          meaningInEnglish: z.string().max(MAX_MEANING_LENGTH),
          factIds: factIdsSchema,
        }),
      )
      .max(MAX_FINDINGS),
    unmentionedIds: factIdsSchema,
  }),
});

const readAloudSchema = z.union([
  z.object({ language: z.enum(LANGUAGE_CODES), terms: termsSchema }),
  z.object({
    language: z.enum(LANGUAGE_CODES),
    questions: z.enum(POLICY_KINDS),
  }),
  z.object({ language: z.enum(LANGUAGE_CODES), plan: z.enum(PLAN_IDS) }),
]);

const messageSchema = z.object({
  language: z.enum(LANGUAGE_CODES),
  promises: z
    .array(
      z.object({
        quote: z.string().max(MAX_MEANING_LENGTH),
        meaningInEnglish: z.string().max(MAX_MEANING_LENGTH),
      }),
    )
    .min(1)
    .max(MAX_FINDINGS),
});

const translateSchema = z.object({
  language: z.enum(LANGUAGE_CODES).exclude(["en-IN"]),
  lines: z.array(z.string().min(1).max(MAX_MEANING_LENGTH)).max(MAX_FINDINGS),
});

export type TranslateRequest = z.infer<typeof translateSchema>;

export async function readAudio(
  request: Request,
  maxBytes = MAX_AUDIO_BYTES,
): Promise<PitchAudio> {
  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");

  if (!(audio instanceof File) || !audio.type.startsWith("audio/")) {
    throw new BadRequestError("Send a recording of the pitch.");
  }
  if (audio.size === 0) {
    throw new BadRequestError("The recording is empty. Try again.");
  }
  if (audio.size > maxBytes) {
    throw new BadRequestError("The recording is too long.");
  }

  return {
    data: new Uint8Array(await audio.arrayBuffer()),
    filename: audio.name,
    contentType: audio.type,
  };
}

export interface CheckRequest {
  turns: Turn[];
  terms: PolicyTerms;
}

export function readCheckRequest(request: Request): Promise<CheckRequest> {
  return readJson(
    request,
    checkSchema,
    `Send a policy and what was said, up to ${MAX_TRANSCRIPT_LENGTH} characters.`,
  );
}

export function readSpeakRequest(request: Request): Promise<SpeakRequest> {
  return readJson(request, speakSchema, "We cannot read this result aloud.");
}

export function readReadAloudRequest(
  request: Request,
): Promise<ReadAloudRequest> {
  return readJson(request, readAloudSchema, "There is nothing to read aloud.");
}

export function readMessageRequest(request: Request): Promise<MessageRequest> {
  return readJson(request, messageSchema, "There is nothing to ask about.");
}

export function readTranslateRequest(
  request: Request,
): Promise<TranslateRequest> {
  return readJson(request, translateSchema, "We cannot translate this.");
}

async function readJson<Body>(
  request: Request,
  schema: z.ZodType<Body>,
  problem: string,
): Promise<Body> {
  const body: unknown = await request.json().catch(() => null);
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new BadRequestError(problem);
  }
  return result.data;
}
