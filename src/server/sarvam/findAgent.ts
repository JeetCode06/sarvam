import type { SarvamAIClient } from "sarvamai";
import { z } from "zod";
import type { SpokenLine } from "./transcribeCall";

/** The first minutes are enough to tell a seller from a customer. */
const MAX_CHARACTERS = 4000;
const PREFIX = "speaker_";

const answerSchema = z.object({ choice: z.string() });

/** Returns the speaker who is selling the plan. */
export async function findAgent(
  client: Pick<SarvamAIClient, "decisions">,
  lines: SpokenLine[],
): Promise<string | undefined> {
  const speakers = [...new Set(lines.map(({ speaker }) => speaker))];
  if (speakers.length < 2) {
    return speakers[0];
  }

  const { answers } = await client.decisions.create({
    model: "sarvam-prism",
    state: {
      conversation: lines
        .map(({ speaker, text }) => `${PREFIX}${speaker}: ${text}`)
        .join("\n")
        .slice(0, MAX_CHARACTERS),
    },
    questions: {
      agent: {
        type: "choice",
        instructions:
          "One person in this conversation is an agent selling an insurance plan. Who is it?",
        criteria: Object.fromEntries(
          speakers.map((speaker) => [
            `${PREFIX}${speaker}`,
            `${PREFIX}${speaker} describes and sells the plan, and answers the questions about it.`,
          ]),
        ),
      },
    },
  });
  return answerSchema.parse(answers.agent).choice.slice(PREFIX.length);
}
