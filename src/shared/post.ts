/** A failure whose message is written for the visitor. */
export class VisitorError extends Error {}

const TOO_MANY_REQUESTS = 429;

export async function post<Reply>(
  path: string,
  body: BodyInit,
): Promise<Reply> {
  const response = await fetch(path, { method: "POST", body }).catch(() => {
    throw new VisitorError(
      "We could not reach the server. Check your internet connection.",
    );
  });
  // The host's own error pages are not JSON.
  const reply: unknown = await response.json().catch(() => null);

  if (!response.ok || reply === null) {
    throw new VisitorError(readError(reply, response.status));
  }
  return reply as Reply;
}

function readError(reply: unknown, status: number): string {
  if (reply && typeof reply === "object" && "error" in reply) {
    return String(reply.error);
  }
  return status === TOO_MANY_REQUESTS
    ? "That was a lot of tries. Wait a few minutes and try again."
    : "Something went wrong on our side. Try again.";
}
