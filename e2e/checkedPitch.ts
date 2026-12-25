import type { CheckedPromise } from "@/features/verdict/types";
import { surakshaPlus } from "@fixtures/surakshaPlus";

const NO_NUMBERS = {
  yearsToPay: null,
  rupeesPerPayment: null,
  rupeesOfLifeCover: null,
  yearsLockedIn: null,
};

const factsCalled = (...ids: string[]) =>
  surakshaPlus.facts.filter(({ id }) => ids.includes(id));

export const TRANSCRIPT =
  "এই Suraksha Plus plan-টা একদম FD-র মতো। আপনি শুধু একবারই টাকা দেবেন ₹1,00,000, ব্যাস। সাথে ₹10,00,000-এর life cover। আর প্রত্যেক বছর একটা free health checkup-ও পাবেন।";

/** One promise for each verdict, in the shape our own API returns. */
export const CHECKED: CheckedPromise[] = [
  {
    promise: {
      quote: "আপনি শুধু একবারই টাকা দেবেন ₹1,00,000, ব্যাস।",
      meaningInEnglish: "You will pay ₹1,00,000 only once.",
      numbers: { ...NO_NUMBERS, yearsToPay: 1, rupeesPerPayment: 100_000 },
    },
    judgement: { verdict: "contradicts", probability: 0.97, factId: "premium" },
    verdict: "contradicts",
    facts: factsCalled("years_to_pay"),
  },
  {
    promise: {
      quote: "সাথে ₹10,00,000-এর life cover।",
      meaningInEnglish: "There is a life cover of ₹10,00,000.",
      numbers: { ...NO_NUMBERS, rupeesOfLifeCover: 1_000_000 },
    },
    judgement: { verdict: "matches", probability: 0.97, factId: "life_cover" },
    verdict: "matches",
    facts: factsCalled("life_cover"),
  },
  {
    promise: {
      quote: "আর প্রত্যেক বছর একটা free health checkup-ও পাবেন।",
      meaningInEnglish: "You also get a free health checkup every year.",
      numbers: NO_NUMBERS,
    },
    judgement: { verdict: "not_in_paper", probability: 0.96, factId: null },
    verdict: "not_in_paper",
    facts: [],
  },
  {
    promise: {
      quote: "এই Suraksha Plus plan-টা একদম FD-র মতো।",
      meaningInEnglish: "This Suraksha Plus plan is just like an FD.",
      numbers: NO_NUMBERS,
    },
    judgement: { verdict: "contradicts", probability: 0.7, factId: "product" },
    verdict: "not_sure",
    facts: [],
  },
];

export const MESSAGE =
  "নমস্কার। আপনি আমাকে এই কথাগুলো বলেছিলেন:\n1. শুধু একবার ₹1,00,000 দিতে হবে।\n2. প্রত্যেক বছর free health checkup পাব।\n3. এটা FD-র মতো।\nকথাগুলো লিখে দিন, আর policy-র কোন পাতায় আছে বলুন। তারপরই আমি সই করব।";

export const SPOKEN_TEXT =
  "কাগজ 4টির মধ্যে 1টি কথার সঙ্গে একমত নয়। সই করার আগে সব কথা লিখিয়ে নিন।";
