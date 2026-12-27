import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { writeScript, type SpokenFinding } from "./writeScript";

const PAY_ONCE: SpokenFinding = {
  verdict: "contradicts",
  meaningInEnglish: "You pay 100000 rupees only once.",
  factIds: ["years_to_pay"],
};
const CHECKUP: SpokenFinding = {
  verdict: "not_in_paper",
  meaningInEnglish: "You get a free health checkup.",
  factIds: [],
};

const scriptFor = (findings: SpokenFinding[], unmentionedIds: string[] = []) =>
  writeScript({ findings, unmentionedIds }, surakshaPlus);

describe("writeScript", () => {
  it("says the worst news first and ends with what to do", () => {
    const script = scriptFor([CHECKUP, PAY_ONCE], ["lock_in"]);

    expect(script).toEqual([
      "The agent told you: You pay 1,00,000 rupees only once. But the insurance policy says: Premiums must be paid every year for 10 years.",
      "In total, you will pay ₹10,00,000 over 10 years.",
      "The agent told you: You get a free health checkup. We did not find this in the insurance policy.",
      "The agent did not tell you this: Money cannot be withdrawn during the first 5 years.",
      "Before you sign, ask the agent to give you every promise in writing.",
    ]);
  });

  it("admits when we are not sure", () => {
    const script = scriptFor([{ ...CHECKUP, verdict: "not_sure" }]);

    expect(script[1]).toContain("We are not sure about this one.");
  });

  it("does not read out promises that match", () => {
    const script = scriptFor([{ ...CHECKUP, verdict: "matches" }]);

    expect(script).toHaveLength(2);
  });

  it("says so when it leaves something out", () => {
    const script = scriptFor(Array.from({ length: 40 }, () => PAY_ONCE));

    expect(script.length).toBeLessThan(15);
    expect(script.at(-2)).toBe("The rest is on the screen.");
  });
});
