import { describe, expect, it } from "vitest";
import { spokenAmounts } from "./spokenAmounts";

describe("spokenAmounts", () => {
  it.each([
    ["You pay one lakh rupees.", [100_000]],
    ["The family gets 10 lakh.", [1_000_000]],
    ["Twenty-five lakhs of cover.", [2_500_000]],
    ["1.5 crore on death", [15_000_000]],
    ["one lakh fifty thousand", [150_000]],
    ["two hundred rupees", [200]],
    ["for two, three years", [2, 3]],
    ["pay for ten years, get 12%", [10, 12]],
    ["a lakh a year", [100_000]],
    ["no numbers here", []],
  ])("reads %j", (text, expected) => {
    expect(spokenAmounts(text)).toEqual(expected);
  });
});
