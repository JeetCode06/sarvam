import { SarvamAIError } from "sarvamai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as check } from "@/app/api/check/route";
import { POST as transcribe } from "@/app/api/transcribe/route";
import {
  MAX_AUDIO_BYTES,
  MAX_TRANSCRIPT_LENGTH,
} from "@/features/pitch/limits";

const sarvam = vi.hoisted(() => ({
  speechToText: { transcribe: vi.fn() },
  chat: { completionsV2: vi.fn() },
  decisions: { create: vi.fn() },
}));

vi.mock("./sarvam/client", () => ({ createSarvamClient: () => sarvam }));

const URL = "http://localhost/api";

function audioRequest(bytes: number, type = "audio/wav"): Request {
  const body = new FormData();
  body.set("audio", new File([new Uint8Array(bytes)], "pitch.wav", { type }));
  return new Request(URL, { method: "POST", body });
}

const textRequest = (body: string) =>
  new Request(URL, { method: "POST", body });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("POST /api/transcribe", () => {
  it("returns what Saaras heard", async () => {
    sarvam.speechToText.transcribe.mockResolvedValue({ transcript: "নমস্কার" });

    const response = await transcribe(audioRequest(10));

    expect(await response.json()).toEqual({ transcript: "নমস্কার" });
    expect(sarvam.speechToText.transcribe).toHaveBeenCalledWith(
      expect.objectContaining({
        file: expect.objectContaining({ contentType: "audio/wav" }),
      }),
    );
  });

  it.each([
    ["an empty file", audioRequest(0)],
    ["a huge file", audioRequest(MAX_AUDIO_BYTES + 1)],
    ["a file that is not audio", audioRequest(10, "text/html")],
    ["no form at all", textRequest("hello")],
  ])("refuses %s without calling Sarvam", async (_, request) => {
    expect((await transcribe(request)).status).toBe(400);
    expect(sarvam.speechToText.transcribe).not.toHaveBeenCalled();
  });

  it.each([
    [429, 429],
    [503, 502],
  ])("turns Sarvam's %i into %i", async (statusCode, expected) => {
    sarvam.speechToText.transcribe.mockRejectedValue(
      new SarvamAIError({ statusCode }),
    );

    const response = await transcribe(audioRequest(10));

    expect(response.status).toBe(expected);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  });
});

describe("POST /api/check", () => {
  it("returns the checked promises", async () => {
    sarvam.chat.completionsV2.mockResolvedValue({
      choices: [{ message: { content: '{"promises":[]}' } }],
    });

    const response = await check(textRequest('{"transcript":"Hello aunty"}'));

    expect(await response.json()).toEqual({ checked: [] });
  });

  it.each([
    ["blank text", { transcript: "  " }],
    ["no text", {}],
    ["very long text", { transcript: "a".repeat(MAX_TRANSCRIPT_LENGTH + 1) }],
  ])("refuses %s without calling Sarvam", async (_, body) => {
    const response = await check(textRequest(JSON.stringify(body)));

    expect(response.status).toBe(400);
    expect(sarvam.chat.completionsV2).not.toHaveBeenCalled();
  });

  it("refuses a body that is not JSON", async () => {
    expect((await check(textRequest("hello"))).status).toBe(400);
  });

  it("does not leak the details of an unexpected failure", async () => {
    sarvam.chat.completionsV2.mockRejectedValue(new Error("secret"));

    const response = await check(textRequest('{"transcript":"Hello aunty"}'));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
  });
});
