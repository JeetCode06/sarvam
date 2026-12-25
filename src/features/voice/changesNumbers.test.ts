import { describe, expect, it } from "vitest";
import { changesNumbers } from "./changesNumbers";

const ORIGINAL = "You pay ₹1,00,000 for 10 years. The cover is ₹10,00,000.";

describe("changesNumbers", () => {
  it.each([
    ["the same numbers", "১০ নয়, 10 বছর ₹1,00,000, cover ₹10,00,000"],
    ["western commas", "10 साल, 100,000 रुपये"],
    ["amounts in lakh", "10 साल, 1 लाख, 10 लाख का cover"],
    ["numbers written as words", "दस साल तक एक लाख"],
  ])("accepts %s", (_, translated) => {
    expect(changesNumbers(ORIGINAL, translated)).toBe(false);
  });

  it.each([
    ["different years", "7 साल, ₹1,00,000"],
    ["a wrong number in Bengali digits", "৭ বছর"],
    ["a lost zero", "10 साल, ₹10,000"],
  ])("catches %s", (_, translated) => {
    expect(changesNumbers(ORIGINAL, translated)).toBe(true);
  });
});
