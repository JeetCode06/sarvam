import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it, vi } from "vitest";
import { agentAlone } from "@/features/pitch/turns";
import type { SpokenItem } from "@/features/verdict/types";
import { checkPitch } from "./checkPitch";

/** What Saaras heard in the first live test. */
const TRANSCRIPT =
  "আপনি শুধু একবারই টাকা দেবেন ₹1,00,000, ব্যাস। Return একদম guaranteed, বছরে 12%। তাই এখানে একটা সই করে দিন।";

const PAY_ONCE: SpokenItem[] = [
  {
    quote: "আপনি শুধু একবারই টাকা দেবেন ₹1,00,000",
    meaningInEnglish: "You pay ₹1,00,000 only once.",
    kind: "rupeesPerPayment",
    amount: 100_000,
  },
  {
    quote: "আপনি শুধু একবারই টাকা দেবেন ₹1,00,000",
    meaningInEnglish: "You pay ₹1,00,000 only once.",
    kind: "yearsToPay",
    amount: 1,
  },
];
const GUARANTEED: SpokenItem = {
  quote: "Return একদম guaranteed, বছরে 12%",
  meaningInEnglish: "The return is guaranteed at 12% a year.",
  kind: "wording",
  amount: null,
};

const choice = (option: string, probability = 0.97) => ({
  type: "choice",
  choice: option,
  confidence: probability,
  probabilities: { [option]: probability },
});

const answersFor = (claim: number, verdict: string, line: string) => ({
  [`claim_${claim}_verdict`]: choice(verdict),
  [`claim_${claim}_line`]: choice(line),
});

function fakeClient(
  content: string | null,
  answers = {},
  finishReason = "stop",
) {
  const completionsV2 = vi.fn().mockResolvedValue({
    choices: [{ message: { content }, finish_reason: finishReason }],
  });
  const create = vi.fn().mockResolvedValue({ answers });
  const client = { chat: { completionsV2 }, decisions: { create } };
  return {
    client: client as unknown as Parameters<typeof checkPitch>[0],
    completionsV2,
    create,
  };
}

const reply = (...promises: SpokenItem[]) => JSON.stringify({ promises });

describe("checkPitch", () => {
  it("catches both lies from the first live test, in spoken order", async () => {
    const { client } = fakeClient(reply(...PAY_ONCE, GUARANTEED), {
      ...answersFor(1, "contradicts", "years_to_pay"),
      ...answersFor(2, "contradicts", "returns"),
    });

    const { checked } = await checkPitch(
      client,
      agentAlone(TRANSCRIPT),
      surakshaPlus,
    );

    expect(
      checked.map(({ verdict, facts }) => [
        verdict,
        ...facts.map(({ id }) => id),
      ]),
    ).toStrictEqual([
      ["contradicts", "years_to_pay"],
      ["contradicts", "returns"],
    ]);
  });

  it("reports a quote that was never said, and does not judge it", async () => {
    const quote = "free foreign holiday every year";
    const { client, create } = fakeClient(reply({ ...GUARANTEED, quote }));

    expect(
      await checkPitch(client, agentAlone(TRANSCRIPT), surakshaPlus),
    ).toEqual({
      checked: [],
      inventedQuotes: [quote],
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("never counts the customer's words as the agent's", async () => {
    const question = "Is the return guaranteed?";
    const { client, completionsV2 } = fakeClient(
      reply({ ...GUARANTEED, quote: question }),
    );

    const report = await checkPitch(
      client,
      [
        { isAgent: false, text: question },
        { isAgent: true, text: "No, it depends on the market." },
      ],
      surakshaPlus,
    );

    expect(report).toEqual({ checked: [], inventedQuotes: [question] });
    expect(completionsV2.mock.calls[0]?.[0].messages[1].content).toContain(
      "Customer: Is the return guaranteed?\nAgent: No,",
    );
  });

  it("does not trust an answer that was cut off", async () => {
    const { client } = fakeClient(reply(GUARANTEED), {}, "length");

    await expect(
      checkPitch(client, agentAlone(TRANSCRIPT), surakshaPlus),
    ).rejects.toThrow(/no complete answer/);
  });

  it("says it is not sure when no policy line fits", async () => {
    const { client } = fakeClient(
      reply(GUARANTEED),
      answersFor(1, "contradicts", "none"),
    );

    const { checked } = await checkPitch(
      client,
      agentAlone(TRANSCRIPT),
      surakshaPlus,
    );

    expect(checked[0]?.verdict).toBe("not_sure");
  });

  it("spends nothing on a silent recording", async () => {
    const { client, completionsV2 } = fakeClient(reply());

    expect(await checkPitch(client, agentAlone(""), surakshaPlus)).toEqual({
      checked: [],
      inventedQuotes: [],
    });
    expect(completionsV2).not.toHaveBeenCalled();
  });

  it.each([
    ["an empty reply", null],
    ["a reply that is not JSON", "Sure! Here are the promises"],
    ["a reply with the wrong shape", '{"promises":[{"quote":1}]}'],
  ])("fails loudly on %s", async (_, content) => {
    const { client } = fakeClient(content);

    await expect(
      checkPitch(client, agentAlone(TRANSCRIPT), surakshaPlus),
    ).rejects.toThrow();
  });
});
