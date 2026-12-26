import { describe, expect, it } from "vitest";
import { findQuestion } from "./findQuestion";
import type { Turn } from "./turns";

const CALL: Turn[] = [
  { isAgent: true, text: "নমস্কার কাকিমা।" },
  { isAgent: false, text: "Return কি guaranteed?" },
  { isAgent: true, text: "হ্যাঁ, অবশ্যই। আর দশ বছর টাকা দিতে হবে।" },
  { isAgent: true, text: "Cover দশ লাখ।" },
];

describe("findQuestion", () => {
  it("finds what the agent was answering", () => {
    expect(findQuestion("হ্যাঁ অবশ্যই", CALL)).toBe("Return কি guaranteed?");
  });

  it("allows a word or two before the answer", () => {
    expect(findQuestion("অবশ্যই", CALL)).toBe("Return কি guaranteed?");
  });

  it.each([
    ["the agent has moved on to something else", "দশ বছর টাকা দিতে হবে"],
    ["the call opened with it", "নমস্কার কাকিমা"],
    ["the agent was already talking", "Cover দশ লাখ"],
    ["the words are the customer's", "Return কি guaranteed"],
    ["nobody said it", "free holiday"],
  ])("finds nothing when %s", (_, quote) => {
    expect(findQuestion(quote, CALL)).toBeUndefined();
  });
});
