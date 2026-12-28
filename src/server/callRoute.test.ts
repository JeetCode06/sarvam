import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/call/route";
import { MAX_CALL_BYTES } from "@/features/pitch/limits";

const sarvam = vi.hoisted(() => ({
  speechToTextJob: {
    initialise: vi.fn(),
    getUploadLinks: vi.fn(),
    start: vi.fn(),
    getStatus: vi.fn(),
    getDownloadLinks: vi.fn(),
  },
  decisions: { create: vi.fn() },
}));
const storage = vi.fn();

vi.mock("./sarvam/client", () => ({ createSarvamClient: () => sarvam }));
vi.mock("node:timers/promises", () => ({ setTimeout: () => undefined }));

const { speechToTextJob: job, decisions } = sarvam;
const DONE = {
  job_state: "Completed",
  job_details: [{ outputs: [{ file_name: "0.json" }] }],
};

function send(bytes = 10): Promise<Response> {
  const body = new FormData();
  const wav = new File([new Uint8Array(bytes)], "x.wav", { type: "audio/wav" });
  body.set("audio", wav);
  return POST(new Request("http://localhost", { method: "POST", body }));
}

function hear(...lines: [speaker: string, text: string][]): void {
  const entries = lines.map(([speaker_id, transcript]) => ({
    speaker_id,
    transcript,
  }));
  storage.mockImplementation(async (_, options) =>
    options?.method === "PUT"
      ? new Response()
      : Response.json({ diarized_transcript: { entries } }),
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", storage);
  job.initialise.mockResolvedValue({ job_id: "job" });
  job.getUploadLinks.mockResolvedValue({
    upload_urls: { "call.wav": { file_url: "https://storage/in" } },
  });
  job.getStatus.mockResolvedValue(DONE);
  job.getDownloadLinks.mockResolvedValue({
    download_urls: { "0.json": { file_url: "https://storage/out" } },
  });
  decisions.create.mockResolvedValue({
    answers: { agent: { type: "choice", choice: "speaker_1" } },
  });
});

describe("POST /api/call", () => {
  it("returns who said what, without empty lines", async () => {
    job.getStatus.mockResolvedValueOnce({ job_state: "Running" });
    hear(["0", "Is it safe?"], ["1", " Fully safe. "], ["1", " "]);

    const response = await send();

    expect(await response.json()).toEqual({
      turns: [
        { isAgent: false, text: "Is it safe?" },
        { isAgent: true, text: "Fully safe." },
      ],
    });
    expect(job.getStatus).toHaveBeenCalledTimes(2);
    expect(storage).toHaveBeenCalledWith(
      "https://storage/in",
      expect.objectContaining({ method: "PUT" }),
    );
  });

  it("does not ask who the agent is when only one person speaks", async () => {
    hear(["0", "Hello aunty."], ["0", "Fully safe."]);

    const { turns } = await (await send()).json();

    expect(turns).toHaveLength(2);
    expect(turns.every((turn: { isAgent: boolean }) => turn.isAgent)).toBe(
      true,
    );
    expect(decisions.create).not.toHaveBeenCalled();
  });

  it("returns nothing for a call without words", async () => {
    hear();

    expect(await (await send()).json()).toEqual({ turns: [] });
  });

  it.each([0, MAX_CALL_BYTES + 1])(
    "refuses a file of %i bytes before paying",
    async (bytes) => {
      expect((await send(bytes)).status).toBe(400);
      expect(job.initialise).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["the job fails", { job_state: "Failed", error_message: "bad audio" }],
    ["there is no output", { job_state: "Completed", job_details: [] }],
  ])("gives up when %s", async (_, status) => {
    hear(["0", "Hello"]);
    job.getStatus.mockResolvedValue(status);

    expect((await send()).status).toBe(500);
  });

  it("says that Sarvam is busy when the job never finishes", async () => {
    hear(["0", "Hello"]);
    job.getStatus.mockResolvedValue({ job_state: "Running" });

    expect((await send()).status).toBe(503);
  });

  it("gives up when the storage refuses the file", async () => {
    storage.mockResolvedValue(new Response("", { status: 403 }));

    expect((await send()).status).toBe(500);
    expect(job.start).not.toHaveBeenCalled();
  });

  it("gives up when there is no link to the storage", async () => {
    job.getUploadLinks.mockResolvedValue({ upload_urls: {} });

    expect((await send()).status).toBe(500);
  });
});
