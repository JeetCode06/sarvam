import { describe, expect, it } from "vitest";
import { groupItems } from "./groupItems";
import { promiseWith } from "./testPromise";
import type { SpokenItem } from "./types";

const item = (
  quote: string,
  kind: SpokenItem["kind"],
  amount: number | null = null,
): SpokenItem => ({ quote, meaningInEnglish: "meaning", kind, amount });

describe("groupItems", () => {
  it("joins two numbers from one sentence", () => {
    const quote = "১০ বছর ধরে প্রত্যেক বছর ₹1,00,000";
    const items = [
      item(quote, "yearsToPay", 10),
      item(quote, "rupeesPerPayment", 100_000),
    ];

    expect(groupItems(items)).toEqual([
      promiseWith({ yearsToPay: 10, rupeesPerPayment: 100_000 }, { quote }),
    ]);
  });

  it("keeps the meaning of every number it joins", () => {
    const items = [
      { ...item("a", "rupeesPerPayment", 1), meaningInEnglish: "You pay ₹1." },
      { ...item("a", "yearsToPay", 1), meaningInEnglish: "You pay once." },
    ];

    expect(groupItems(items)[0]?.meaningInEnglish).toBe(
      "You pay ₹1. You pay once.",
    );
  });

  it.each([
    "You pay ₹1,00,000 only once.",
    "You pay ₹1,00,000 just one time.",
    "There is a single payment of ₹1,00,000.",
  ])("does not add one year to %j", (paid) => {
    const items = [
      { ...item("a", "rupeesPerPayment", 100_000), meaningInEnglish: paid },
      { ...item("a", "yearsToPay", 1), meaningInEnglish: "Pay for one year." },
    ];

    expect(groupItems(items)).toEqual([
      promiseWith(
        { yearsToPay: 1, rupeesPerPayment: 100_000 },
        { quote: "a", meaningInEnglish: paid },
      ),
    ]);
  });

  it("keeps a wording claim apart from a number in the same sentence", () => {
    const quote = "কোনো risk নেই, সাথে ₹10,00,000-এর life cover";
    const items = [
      item(quote, "wording"),
      item(quote, "rupeesOfLifeCover", 1_000_000),
    ];

    expect(groupItems(items)).toEqual([
      promiseWith({}, { quote }),
      promiseWith({ rupeesOfLifeCover: 1_000_000 }, { quote }),
    ]);
  });

  it("does not mix numbers from different sentences", () => {
    const items = [item("a", "yearsToPay", 1), item("b", "yearsLockedIn", 5)];

    expect(groupItems(items)).toHaveLength(2);
  });

  it("treats a missing amount as wording", () => {
    expect(groupItems([item("a", "yearsToPay")])).toEqual([
      promiseWith({}, { quote: "a" }),
    ]);
  });

  it("handles an empty list", () => {
    expect(groupItems([])).toEqual([]);
  });
});
