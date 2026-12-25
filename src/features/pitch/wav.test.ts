import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_PITCH_SECONDS } from "./limits";
import { encodeWav, isSilent, readSamples } from "./wav";

const SAMPLE_RATE = 16_000;

const viewOf = async (wav: Blob) => new DataView(await wav.arrayBuffer());

function textAt(view: DataView, offset: number): string {
  return new TextDecoder().decode(new Uint8Array(view.buffer, offset, 4));
}

afterEach(() => vi.unstubAllGlobals());

describe("encodeWav", () => {
  it("writes a header that describes 16 kHz, 16-bit, one channel", async () => {
    const view = await viewOf(encodeWav(new Float32Array(100)));

    expect(view.byteLength).toBe(244);
    expect([0, 8, 12, 36].map((offset) => textAt(view, offset))).toEqual([
      "RIFF",
      "WAVE",
      "fmt ",
      "data",
    ]);
    expect(view.getUint32(4, true)).toBe(236);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(SAMPLE_RATE);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(200);
  });

  it("limits samples that are too loud, instead of wrapping them", async () => {
    const view = await viewOf(encodeWav(new Float32Array([2, -2])));

    expect(view.getInt16(44, true)).toBe(32_767);
    expect(view.getInt16(46, true)).toBe(-32_767);
  });
});

describe("isSilent", () => {
  it("knows silence and hiss from speech", () => {
    expect(isSilent(new Float32Array(10))).toBe(true);
    expect(isSilent(new Float32Array([0.005, -0.005]))).toBe(true);
    expect(isSilent(new Float32Array([0, -0.3, 0]))).toBe(false);
  });
});

describe("readSamples", () => {
  it("cuts a recording that runs over the limit", async () => {
    const tooLong = new Float32Array((MAX_PITCH_SECONDS + 5) * SAMPLE_RATE);
    vi.stubGlobal(
      "OfflineAudioContext",
      class {
        decodeAudioData = () => ({ getChannelData: () => tooLong });
      },
    );

    const samples = await readSamples(new Blob(["audio"]));

    expect(samples).toHaveLength(MAX_PITCH_SECONDS * SAMPLE_RATE);
  });
});
