import { SarvamAIError } from "sarvamai";
import { describeSarvamError } from "@/shared/describeSarvamError";
import { BadRequestError } from "./readRequest";

const BAD_REQUEST = 400;
const TOO_MANY_REQUESTS = 429;
const SERVER_ERROR = 500;
const BAD_GATEWAY = 502;

/** Runs a route's work and turns any failure into a message for the visitor. */
export async function respond(work: () => Promise<object>): Promise<Response> {
  try {
    return Response.json(await work());
  } catch (error) {
    if (error instanceof BadRequestError) {
      return refuse(error.message, BAD_REQUEST);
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
  return error.statusCode === TOO_MANY_REQUESTS
    ? TOO_MANY_REQUESTS
    : BAD_GATEWAY;
}
