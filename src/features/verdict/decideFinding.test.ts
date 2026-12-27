import { nirogChhaya } from "@fixtures/nirogChhaya";
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { describe, expect, it } from "vitest";
import { decideFinding } from "./decideFinding";
import { promiseWith } from "./testPromise";
import type { Judgement } from "./types";

const prism = (
  verdict: Judgement["verdict"],
  probability = 0.97,
): Judgement => ({ verdict, probability, factId: "years_to_pay" });

const PAY_ONCE = promiseWith({ yearsToPay: 1 });
const PAY_TEN_YEARS = promiseWith({ yearsToPay: 10 });

describe("decideFinding", () => {
  it("reports a contradiction when code and Prism agree", () => {
    const finding = decideFinding(PAY_ONCE, prism("contradicts"), surakshaPlus);

    expect(finding.verdict).toBe("contradicts");
  });

  it("does not accuse an honest agent whose number was misread", () => {
    // Seen in the first live test: ₹1,00,000 was filed as 1,00,000 years.
    const misread = promiseWith({ yearsToPay: 100_000 });

    expect(decideFinding(misread, prism("matches"), surakshaPlus)).toEqual({
      verdict: "not_sure",
      facts: [],
    });
  });

  it("does not accuse an agent who names the monthly premium", () => {
    const monthly = promiseWith(
      { rupeesPerPayment: 1542 },
      { meaningInEnglish: "The premium is ₹1,542 per month." },
    );

    expect(
      decideFinding(monthly, prism("contradicts"), nirogChhaya).verdict,
    ).toBe("not_sure");
  });

  it("does not accuse when typed words could mean seven or sixty", () => {
    // Seen live: "sath hazar", meant as 60,000, was read as 7,000.
    const facts = surakshaPlus.facts.map((fact) =>
      fact.number?.name === "rupeesPerPayment"
        ? { ...fact, number: { ...fact.number, value: 60_000 } }
        : fact,
    );
    const typed = promiseWith(
      { rupeesPerPayment: 7000 },
      { quote: "sath hazar rupaye saal ka" },
    );
    const finding = decideFinding(typed, prism("contradicts"), {
      ...surakshaPlus,
      facts,
    });

    expect(finding).toEqual({ verdict: "not_sure", facts: [] });
  });

  it("does not clear an agent when Prism is confident of a lie", () => {
    expect(
      decideFinding(PAY_TEN_YEARS, prism("contradicts"), surakshaPlus).verdict,
    ).toBe("not_sure");
  });

  it("trusts the numbers when Prism is unsure", () => {
    expect(
      decideFinding(PAY_ONCE, prism("matches", 0.6), surakshaPlus).verdict,
    ).toBe("contradicts");
  });

  it("uses Prism when there is no number to compare", () => {
    expect(
      decideFinding(promiseWith(), prism("contradicts"), surakshaPlus),
    ).toMatchObject({
      verdict: "contradicts",
      facts: [{ id: "years_to_pay" }],
    });
  });
});
