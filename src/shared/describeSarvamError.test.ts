import { SarvamAIError } from "sarvamai";
import { describe, expect, it } from "vitest";
import { describeSarvamError } from "./describeSarvamError";

describe("describeSarvamError", () => {
  it.each([
    [400, /under 30 seconds/],
    [402, /credits have run out/],
    [403, /rejected the API key/],
    [429, /Wait a minute/],
    [503, /busy/],
    [500, /Something went wrong/],
  ])("explains status %i", (statusCode, message) => {
    expect(describeSarvamError(new SarvamAIError({ statusCode }))).toMatch(
      message,
    );
  });

  it("handles a lost connection, which has no status", () => {
    expect(describeSarvamError(new SarvamAIError({}))).toMatch(
      /Something went wrong/,
    );
  });

  it("does not leak details of other errors", () => {
    expect(describeSarvamError(new Error("secret"))).not.toContain("secret");
  });
});
