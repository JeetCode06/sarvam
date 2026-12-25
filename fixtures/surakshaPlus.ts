import type { Policy } from "@/features/verdict/types";
import { surakshaPlusTranslations as inWords } from "./surakshaPlusTranslations";

/** A made-up plan from a made-up insurer, used for the demo and tests. */
export const surakshaPlus: Policy = {
  insurer: "Bharosa Jeevan",
  isMadeUp: true,
  planName: "Suraksha Plus",
  facts: [
    {
      id: "product",
      line: "This is a unit-linked life insurance plan. Your money is invested in the market. It is not a bank deposit.",
      translations: inWords.product,
      page: 1,
    },
    {
      id: "premium",
      line: "Yearly premium: ₹1,00,000.",
      translations: inWords.premium,
      page: 2,
      number: { name: "rupeesPerPayment", value: 100_000 },
    },
    {
      id: "years_to_pay",
      line: "Premiums must be paid every year for 10 years.",
      translations: inWords.yearsToPay,
      page: 2,
      number: { name: "yearsToPay", value: 10 },
    },
    {
      id: "life_cover",
      line: "Sum assured on death: ₹10,00,000.",
      translations: inWords.lifeCover,
      page: 3,
      number: { name: "rupeesOfLifeCover", value: 1_000_000 },
    },
    {
      id: "returns",
      line: "Returns depend on the market and are not guaranteed. You can lose money.",
      translations: inWords.returns,
      page: 4,
    },
    {
      id: "lock_in",
      line: "Money cannot be withdrawn during the first 5 years.",
      translations: inWords.lockIn,
      page: 5,
      number: { name: "yearsLockedIn", value: 5 },
    },
  ],
};
