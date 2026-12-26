import { setTimeout as wait } from "node:timers/promises";

const TRIES = 3;
const PAUSE_MS = 500;

/**
 * Tries again when the connection drops. Sarvam's library already does that for
 * error answers, but not when no answer comes at all.
 */
export async function steadyFetch(
  ...[input, options]: Parameters<typeof fetch>
): Promise<Response> {
  for (let left = TRIES - 1; ; left -= 1) {
    try {
      return await fetch(input, options);
    } catch (error) {
      if (left === 0 || !canRepeat(error, options)) {
        throw error;
      }
      await wait(PAUSE_MS);
    }
  }
}

/** fetch reports a lost connection as a TypeError. A stream is spent by then. */
const canRepeat = (error: unknown, options?: RequestInit): boolean =>
  error instanceof TypeError && !(options?.body instanceof ReadableStream);
