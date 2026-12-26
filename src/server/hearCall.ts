import type { SarvamAIClient } from "sarvamai";
import type { Turn } from "@/features/pitch/turns";
import { findAgent } from "./sarvam/findAgent";
import { transcribeCall } from "./sarvam/transcribeCall";
import type { PitchAudio } from "./sarvam/transcribePitch";

/** Turns a recorded conversation into turns, and says which are the agent's. */
export async function hearCall(
  client: Pick<SarvamAIClient, "speechToTextJob" | "decisions">,
  audio: PitchAudio,
): Promise<Turn[]> {
  const lines = await transcribeCall(client, audio);
  const agent = await findAgent(client, lines);
  return lines.map(({ speaker, text }) => ({
    isAgent: speaker === agent,
    text,
  }));
}
