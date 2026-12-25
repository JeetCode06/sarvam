import type { SarvamAI, SarvamAIClient } from "sarvamai";
import { z } from "zod";
import type { AgentPromise, Judgement, Policy } from "@/features/verdict/types";

const NO_LINE = "none";

const VERDICT_CRITERIA = {
  matches: "The policy lines say the same thing as the agent's claim.",
  contradicts:
    "The policy lines say something that cannot be true if the agent's claim is true.",
  not_in_paper: "The policy lines do not mention what the agent claimed.",
};

const choiceSchema = z.object({
  type: z.literal("choice"),
  choice: z.string(),
  probabilities: z.record(z.string(), z.number()),
});

const verdictSchema = z.enum(["matches", "contradicts", "not_in_paper"]);

export interface JudgedPromise {
  promise: AgentPromise;
  judgement: Judgement;
}

/** All questions go in one request, because Sarvam then bills the input once. */
export async function judgePromises(
  client: Pick<SarvamAIClient, "decisions">,
  promises: AgentPromise[],
  policy: Policy,
): Promise<JudgedPromise[]> {
  if (promises.length === 0) {
    return [];
  }

  const response = await client.decisions.create({
    model: "sarvam-prism",
    state: {
      policy_lines: Object.fromEntries(
        policy.facts.map(({ id, line }) => [id, line]),
      ),
      agent_claims: Object.fromEntries(
        promises.map(({ meaningInEnglish }, index) => [
          claimId(index),
          meaningInEnglish,
        ]),
      ),
    },
    questions: buildQuestions(promises.length, policy),
  });

  return promises.map((promise, index) => ({
    promise,
    judgement: readJudgement(response.answers, index),
  }));
}

const claimId = (index: number) => `claim_${index + 1}`;
const verdictKey = (index: number) => `${claimId(index)}_verdict`;
const lineKey = (index: number) => `${claimId(index)}_line`;

function buildQuestions(
  claimCount: number,
  policy: Policy,
): Record<string, SarvamAI.SystemOneQuestion> {
  const lineCriteria = {
    ...Object.fromEntries(policy.facts.map(({ id, line }) => [id, line])),
    [NO_LINE]: "No policy line is about this claim.",
  };

  const questions: Record<string, SarvamAI.SystemOneQuestion> = {};
  for (let index = 0; index < claimCount; index += 1) {
    questions[verdictKey(index)] = {
      type: "choice",
      instructions: `Compare ${claimId(index)} with the policy lines.`,
      criteria: VERDICT_CRITERIA,
    };
    questions[lineKey(index)] = {
      type: "choice",
      instructions: `Which policy line is about the same thing as ${claimId(index)}?`,
      criteria: lineCriteria,
    };
  }
  return questions;
}

function readJudgement(
  answers: SarvamAI.SystemOneResponse["answers"],
  index: number,
): Judgement {
  const verdictAnswer = choiceSchema.parse(answers[verdictKey(index)]);
  const lineAnswer = choiceSchema.parse(answers[lineKey(index)]);

  return {
    verdict: verdictSchema.parse(verdictAnswer.choice),
    probability: verdictAnswer.probabilities[verdictAnswer.choice] ?? 0,
    factId: lineAnswer.choice === NO_LINE ? null : lineAnswer.choice,
  };
}
