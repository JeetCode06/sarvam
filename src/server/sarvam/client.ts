import { SarvamAIClient } from "sarvamai";
import { steadyFetch } from "./steadyFetch";

const TIMEOUT_IN_SECONDS = 60;
const MAX_RETRIES = 2;

export function createSarvamClient(
  apiKey = process.env.SARVAM_API_KEY,
): SarvamAIClient {
  if (!apiKey) {
    throw new Error("SARVAM_API_KEY is missing. Add it to your .env file.");
  }

  return new SarvamAIClient({
    apiSubscriptionKey: apiKey,
    timeoutInSeconds: TIMEOUT_IN_SECONDS,
    maxRetries: MAX_RETRIES,
    fetch: steadyFetch,
  });
}
