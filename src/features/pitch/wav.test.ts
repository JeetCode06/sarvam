import { describe, expect, it } from "vitest";
import { MAX_CALL_BYTES, MAX_CALL_MINUTES } from "./limits";
import { encodeCall, encodeWav, isSilent, SAMPLE_RATE } from "./wav";

const viewOf = async (wav: Blob) => new DataView(await wav.arrayBuffer());

function textAt(view: DataView, offset: number): string {
  return new TextDecoder().decode(new Uint8Array(view.buffer, offset, 4));
}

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

describe("encodeCall", () => {
  const formatOf = (view: DataView) => ({
    format: view.getUint16(20, true),
    sampleRate: view.getUint32(24, true),
    bitsPerSample: view.getUint16(34, true),
  });
  const minutes = (count: number) => new Float32Array(count * 60 * SAMPLE_RATE);

  it("packs samples the way ffmpeg does", async () => {
    const loudness = [0, 1000, -1000, 12_345, -12_345, 32_767, -32_767];
    const samples = Float32Array.from(loudness, (value) => value / 32_767);

    const view = await viewOf(encodeCall(samples));

    expect([...new Uint8Array(view.buffer, 44)]).toEqual([
      255, 206, 78, 151, 23, 128, 0,
    ]);
    expect(formatOf(view)).toEqual({
      format: 7,
      sampleRate: 16_000,
      bitsPerSample: 8,
    });
  });

  it("fits the longest call into one upload", async () => {
    const wav = encodeCall(minutes(MAX_CALL_MINUTES));

    expect(wav.size).toBeLessThanOrEqual(MAX_CALL_BYTES);
    expect(formatOf(await viewOf(wav)).sampleRate).toBe(8000);
  });

  it("keeps the better sound for as long as it fits", async () => {
    const wav = encodeCall(minutes(MAX_CALL_MINUTES / 2));

    expect(wav.size).toBeLessThanOrEqual(MAX_CALL_BYTES);
    expect(formatOf(await viewOf(wav)).sampleRate).toBe(16_000);
  });
});
