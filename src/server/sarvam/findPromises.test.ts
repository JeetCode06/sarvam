import { SarvamAIError } from "sarvamai";
import { describe, expect, it, vi } from "vitest";
import { agentAlone } from "@/features/pitch/turns";
import type { PolicyKind } from "@/features/policy/terms";
import { findPromises } from "./findPromises";

const PROMISE = {
  quote: "only 3 years",
  meaningInEnglish: "The customer pays for 3 years.",
  kind: "yearsToPay",
  amount: 3,
};

const answer = {
  choices: [
    {
      finish_reason: "stop",
      message: { content: JSON.stringify({ promises: [PROMISE] }) },
    },
  ],
};

const failWith = (statusCode?: number) =>
  new SarvamAIError({ message: "no", statusCode });

function ask(
  completionsV2: ReturnType<typeof vi.fn>,
  kind: PolicyKind = "life",
) {
  const client = { chat: { completionsV2 } } as unknown as Parameters<
    typeof findPromises
  >[0];
  return findPromises(client, agentAlone("only 3 years"), kind);
}

const modelsIn = (completionsV2: ReturnType<typeof vi.fn>) =>
  completionsV2.mock.calls.map(([request]) => request.model);

describe("findPromises", () => {
  it.each([
    ["life", "rupeesOfLifeCover", "rupeesOfTreatmentCover"],
    ["health", "rupeesOfTreatmentCover", "rupeesOfLifeCover"],
  ] as const)(
    "asks only for numbers in a %s policy",
    async (kind, own, other) => {
      const completionsV2 = vi.fn().mockResolvedValue({
        choices: [
          { finish_reason: "stop", message: { content: '{"promises":[]}' } },
        ],
      });

      await ask(completionsV2, kind);

      const request = JSON.stringify(completionsV2.mock.calls[0]);
      expect(request).toContain(own);
      expect(request).not.toContain(other);
    },
  );

  it("asks one model when it answers", async () => {
    const completionsV2 = vi.fn().mockResolvedValue(answer);

    expect(await ask(completionsV2)).toEqual([PROMISE]);
    expect(completionsV2).toHaveBeenCalledTimes(1);
  });

  it.each([429, 500, 503])("asks another model after a %i", async (status) => {
    const completionsV2 = vi
      .fn()
      .mockRejectedValueOnce(failWith(status))
      .mockResolvedValueOnce(answer);

    expect(await ask(completionsV2)).toEqual([PROMISE]);
    expect(new Set(modelsIn(completionsV2)).size).toBe(2);
  });

  it.each([400, 402, undefined])(
    "does not ask again after a %s",
    async (status) => {
      const error = failWith(status);
      const completionsV2 = vi.fn().mockRejectedValue(error);

      await expect(ask(completionsV2)).rejects.toBe(error);
      expect(completionsV2).toHaveBeenCalledTimes(1);
    },
  );
});
