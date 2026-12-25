import { SarvamAIError } from "sarvamai";
import { describeSarvamError } from "@/shared/describeSarvamError";
import { BadRequestError } from "./BadRequestError";

const BAD_REQUEST = 400;
const TOO_MANY_REQUESTS = 429;
const SERVER_ERROR = 500;
const BAD_GATEWAY = 502;
const UNAVAILABLE = 503;

/** Statuses from Sarvam that mean the same thing coming from us. */
const PASSED_ON = new Set([BAD_REQUEST, TOO_MANY_REQUESTS, UNAVAILABLE]);

/**
 * Runs a route's work and turns any failure into a status. The page words it for
 * the visitor; the English text is for developers.
 */
export async function respond(work: () => Promise<object>): Promise<Response> {
  try {
    return Response.json(await work());
  } catch (error) {
    if (error instanceof BadRequestError) {
      return refuse(error.message, error.status);
    }
    console.error(error);
    return refuse(describeSarvamError(error), statusFor(error));
  }
}

function refuse(error: string, status: number): Response {
  return Response.json({ error }, { status });
}

function statusFor(error: unknown): number {
  if (!(error instanceof SarvamAIError)) {
    return SERVER_ERROR;
  }
  const { statusCode = BAD_GATEWAY } = error;
  return PASSED_ON.has(statusCode) ? statusCode : BAD_GATEWAY;
}
