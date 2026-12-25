import { SarvamAIError } from "sarvamai";

const MESSAGES: Record<number, string> = {
  400: "Sarvam could not read this file. Recordings must be under 30 seconds.",
  402: "The Sarvam credits have run out.",
  403: "Sarvam rejected the API key.",
  429: "Too many requests at once. Wait a minute and try again.",
  503: "Sarvam is busy right now. Try again in a minute.",
};

const FALLBACK = "Something went wrong while talking to Sarvam. Try again.";

export function describeSarvamError(error: unknown): string {
  if (!(error instanceof SarvamAIError)) {
    return FALLBACK;
  }
  return MESSAGES[error.statusCode ?? 0] ?? FALLBACK;
}
