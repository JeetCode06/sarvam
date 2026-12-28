import { setTimeout as wait } from "node:timers/promises";
import { SarvamAIError, type SarvamAIClient } from "sarvamai";
import { z } from "zod";
import { steadyFetch } from "./steadyFetch";
import type { PitchAudio } from "./transcribePitch";

export interface SpokenLine {
  /** Sarvam numbers the voices. It does not know who they are. */
  speaker: string;
  text: string;
}

const FILE_NAME = "call.wav";
/** The fastest that Sarvam's docs advise. Each check counts towards a limit. */
const POLL_EVERY_MS = 3000;
const MAX_POLLS = 33;
const UNAVAILABLE = 503;

const resultSchema = z.object({
  diarized_transcript: z.object({
    entries: z.array(
      z.object({ speaker_id: z.string(), transcript: z.string() }),
    ),
  }),
});

type JobClient = Pick<SarvamAIClient, "speechToTextJob">;

/**
 * Writes down a long recording and tells the voices apart. Only Sarvam's batch
 * service does that, so the file goes to its storage first.
 */
export async function transcribeCall(
  client: JobClient,
  audio: PitchAudio,
): Promise<SpokenLine[]> {
  const { job_id } = await client.speechToTextJob.initialise({
    job_parameters: {
      model: "saaras:v4",
      mode: "codemix",
      language_code: "unknown",
      with_diarization: true,
    },
  });
  await upload(client, job_id, audio);
  await client.speechToTextJob.start(job_id);

  const outputName = await waitForOutput(client, job_id);
  const { diarized_transcript } = resultSchema.parse(
    await download(client, job_id, outputName),
  );
  return diarized_transcript.entries
    .map(({ speaker_id, transcript }) => ({
      speaker: speaker_id,
      text: transcript.trim(),
    }))
    .filter(({ text }) => text !== "");
}

async function upload(
  client: JobClient,
  jobId: string,
  { data }: PitchAudio,
): Promise<void> {
  const { upload_urls } = await client.speechToTextJob.getUploadLinks({
    job_id: jobId,
    files: [FILE_NAME],
  });
  await fetchFrom(upload_urls[FILE_NAME]?.file_url, {
    method: "PUT",
    body: new Blob([new Uint8Array(data)]),
    headers: { "Content-Type": "audio/wav", "x-ms-blob-type": "BlockBlob" },
  });
}

async function waitForOutput(
  client: JobClient,
  jobId: string,
): Promise<string> {
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    await wait(POLL_EVERY_MS);
    const { job_state, job_details, error_message } =
      await client.speechToTextJob.getStatus(jobId);
    const output = job_details?.[0]?.outputs?.[0]?.file_name;
    if (job_state === "Completed" && output) {
      return output;
    }
    if (job_state === "Completed" || job_state === "Failed") {
      throw new Error(`Saaras could not write the call down: ${error_message}`);
    }
  }
  throw new SarvamAIError({
    message: "Saaras took too long to write the call down.",
    statusCode: UNAVAILABLE,
  });
}

async function download(
  client: JobClient,
  jobId: string,
  outputName: string,
): Promise<unknown> {
  const { download_urls } = await client.speechToTextJob.getDownloadLinks({
    job_id: jobId,
    files: [outputName],
  });
  const response = await fetchFrom(download_urls[outputName]?.file_url);
  return response.json();
}

async function fetchFrom(
  url: string | undefined,
  options?: RequestInit,
): Promise<Response> {
  if (!url) {
    throw new Error("Sarvam gave no link to its storage.");
  }
  const response = await steadyFetch(url, options);
  if (!response.ok) {
    throw new Error(`Sarvam's storage answered ${response.status}.`);
  }
  return response;
}
