import { describe, expect, it } from "vitest";
import { LANGUAGE_CODES } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { answerQuestions } from "./answerQuestions";
import { findPlan, PLAN_IDS, type PlanId } from "./publicPlans";

const answersTo = (id: PlanId) => answerQuestions(findPlan(id), "en-IN");

describe("the insurer's own answers", () => {
  it("answers all five questions for a savings plan", () => {
    expect(answersTo("jeevan_labh")).toEqual([
      "This is insurance, not a bank deposit. Bonuses depend on the insurer's profits and are not guaranteed.",
      "You choose how many years to pay: 10, 15, 16.",
      "₹1,00,000 a year for 10 years is ₹10,00,000 in all.",
      "If you need it early, you have to give up the policy, and only after paying for at least 1 full year.",
      "If you stop after 1 year, no money back is guaranteed. If you pay for 2 years and stop in the second one, only 30% of your premiums is guaranteed.",
    ]);
  });

  it("warns about the market and the lock-in", () => {
    const [returns, , , takeOut, lost] = answersTo("siip");

    expect(returns).toContain("You can lose money.");
    expect(takeOut).toBe("Money cannot be withdrawn during the first 5 years.");
    expect(lost).toContain("only when the policy is 5 years old");
  });

  it("agrees that some plans really are paid once", () => {
    const [, years, total] = answersTo("nivesh_plus");
    expect(years).toBe("The premium is paid only once.");
    expect(total).toBe("The premium is paid only once.");

    expect(answersTo("sanchay_plus")[1]).toContain(
      "You can also choose to pay only once.",
    );
  });

  it("calls amounts guaranteed only while every premium is paid", () => {
    expect(answersTo("jeevan_utsav")[0]).toContain("if you pay every premium");
  });

  it("says so where the insurer's document is silent", () => {
    expect(answersTo("sanchay_plus")[3]).toBe(PAGE_TEXT["en-IN"].askInWriting);
    expect(answersTo("smart_platina_plus")[4]).toBe(
      "If you stop after 1 year, no money back is guaranteed.",
    );
  });

  it.each(LANGUAGE_CODES)("leaves no blank unfilled in %s", (language) => {
    for (const id of PLAN_IDS) {
      const answers = answerQuestions(findPlan(id), language);
      expect(answers).toHaveLength(5);
      for (const answer of answers) {
        expect(answer).not.toMatch(/[#@]|undefined/);
        expect(answer.trim()).not.toBe("");
      }
    }
  });
});

describe("the list of plans", () => {
  it.each(PLAN_IDS)("has a code that fits the plan: %s", (id) => {
    const { uin, returns, document } = findPlan(id);

    // The 4th character says whether the plan is linked to the market.
    expect(uin).toMatch(/^\d{3}[LN]\d{3}V\d{2}$/);
    expect(uin[3]).toBe(returns === "market" ? "L" : "N");
    expect(document).toMatch(
      /^https:\/\/(licindia\.in|www\.sbilife\.co\.in|www\.hdfclife\.com)\//,
    );
  });
});
