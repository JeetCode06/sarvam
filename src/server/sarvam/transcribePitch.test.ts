import { describe, expect, it, vi } from "vitest";
import { createSarvamClient } from "./client";
import { transcribePitch } from "./transcribePitch";

const AUDIO = { data: new Uint8Array([1]), filename: "pitch.m4a" };

function fakeClient(transcript: string) {
  const transcribe = vi.fn().mockResolvedValue({ transcript });
  const client = { speechToText: { transcribe } };
  return {
    client: client as unknown as Parameters<typeof transcribePitch>[0],
    transcribe,
  };
}

describe("transcribePitch", () => {
  it("names the model, because Sarvam's defaults can change", async () => {
    const { client, transcribe } = fakeClient("কাকিমা");

    await transcribePitch(client, AUDIO);

    expect(transcribe).toHaveBeenCalledWith(
      expect.objectContaining({ file: AUDIO, model: "saaras:v4" }),
    );
  });

  it("treats a blank transcript as silence", async () => {
    const { client } = fakeClient("  \n");

    expect(await transcribePitch(client, AUDIO)).toBe("");
  });
});

describe("createSarvamClient", () => {
  it("explains what to do when the key is missing", () => {
    expect(() => createSarvamClient("")).toThrow(/SARVAM_API_KEY is missing/);
  });

  it("creates a client when there is a key", () => {
    expect(createSarvamClient("test-key").chat).toBeDefined();
  });
});
