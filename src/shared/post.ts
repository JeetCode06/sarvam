import type { ProblemName } from "./problems";

/** A failure the visitor can be told about, in their own language. */
export class VisitorError extends Error {
  constructor(readonly problem: ProblemName) {
    super(problem);
  }
}

const BAD_REQUEST = 400;

const PROBLEMS: Record<number, ProblemName> = {
  413: "policyTooLong",
  422: "notAPolicy",
  429: "tooManyTries",
  503: "busy",
};

/** Asks our own server. "refused" says what a 400 means for this request. */
export async function post<Reply>(
  path: string,
  body: BodyInit,
  refused: ProblemName = "ours",
): Promise<Reply> {
  const response = await fetch(path, { method: "POST", body }).catch(() => {
    throw new VisitorError("offline");
  });
  // The host's own error pages are not JSON.
  const reply: unknown = await response.json().catch(() => null);

  if (response.status === BAD_REQUEST) {
    throw new VisitorError(refused);
  }
  if (!response.ok || reply === null) {
    throw new VisitorError(PROBLEMS[response.status] ?? "ours");
  }
  return reply as Reply;
}

export function problemIn(error: unknown): ProblemName {
  return error instanceof VisitorError ? error.problem : "ours";
}
