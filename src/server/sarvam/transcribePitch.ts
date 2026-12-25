import type { SarvamAIClient } from "sarvamai";

export interface PitchAudio {
  data: Uint8Array;
  filename: string;
  contentType?: string;
}

/** Sarvam's instant transcription accepts at most 30 seconds of audio. */
export async function transcribePitch(
  client: Pick<SarvamAIClient, "speechToText">,
  audio: PitchAudio,
): Promise<string> {
  const response = await client.speechToText.transcribe({
    file: audio,
    model: "saaras:v4",
    mode: "codemix",
    language_code: "unknown",
  });

  return response.transcript.trim();
}
