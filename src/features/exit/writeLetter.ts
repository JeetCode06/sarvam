import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { lineIn } from "@/features/policy/lineIn";
import type { Policy, PolicyFact } from "@/features/verdict/types";
import { writeDay } from "./freeLook";

/** Something only the visitor knows. This site never asks for it. */
const BLANK = "____________";

export interface LetterFacts {
  policy: Pick<Policy, "insurer" | "planName">;
  /** What the policy says where the agent said something else. */
  against: PolicyFact[];
  received: string;
}

/** Fixed sentences around what the policy says, so nothing can be made up. */
export function writeLetter(
  { policy, against, received }: LetterFacts,
  language: LanguageCode,
): string {
  const { letter } = PAGE_TEXT[language].exit;
  const reason = [
    against.length > 0 ? letter.toldDifferently : letter.disagree,
  ];
  const evidence = [
    letter.policySays,
    ...against.map((fact) => `- ${lineIn(fact, language)}`),
  ];
  const parts = [
    [`${letter.to}: ${policy.insurer || BLANK}`],
    [letter.subject],
    [
      `${letter.plan}: ${policy.planName || BLANK}`,
      `${letter.policyNumber}: ${BLANK}`,
      `${letter.receivedOn}: ${writeDay(received, language)}`,
    ],
    reason,
    against.length > 0 ? evidence : [],
    [letter.request],
    [`${letter.name}: ${BLANK}`, `${letter.phone}: ${BLANK}`],
  ];
  return parts
    .filter((lines) => lines.length > 0)
    .map((lines) => lines.join("\n"))
    .join("\n\n");
}
