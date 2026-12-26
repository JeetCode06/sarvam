import { MAX_CALL_MINUTES } from "./limits";

/** Sarvam's docs recommend 16 kHz. */
export const SAMPLE_RATE = 16_000;
const BYTES_PER_SAMPLE = 2;
const HEADER_BYTES = 44;
const MAX_INT16 = 32_767;
const QUIETEST_SPEECH = 0.01;

/** Format numbers from the WAV standard. */
const PCM = 1;
const MU_LAW = 7;
const MU_LAW_LOUDEST = 32_635;
const MU_LAW_BIAS = 132;

/**
 * Browsers record in different formats (WebM in Chrome, MP4 in Safari), so we
 * send every recording as the same plain WAV.
 */
export async function readSamples(recording: Blob): Promise<Float32Array> {
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const audio = await context.decodeAudioData(await recording.arrayBuffer());
  return audio.getChannelData(0);
}

export function isSilent(samples: Float32Array): boolean {
  return samples.every((sample) => Math.abs(sample) < QUIETEST_SPEECH);
}

export function encodeWav(samples: Float32Array): Blob {
  const view = createWav(samples.length * BYTES_PER_SAMPLE, {
    format: PCM,
    sampleRate: SAMPLE_RATE,
    bytesPerSample: BYTES_PER_SAMPLE,
  });
  samples.forEach((sample, index) => {
    const offset = HEADER_BYTES + index * BYTES_PER_SAMPLE;
    view.setInt16(offset, toInt16(sample), true);
  });
  return new Blob([view.buffer], { type: "audio/wav" });
}

/**
 * Vercel refuses large uploads, so a call is packed the way phone networks do
 * it (mu-law, one byte per sample). A long one also drops to 8 kHz, which is
 * what a phone line carries.
 */
export function encodeCall(samples: Float32Array): Blob {
  const isLong = samples.length > (MAX_CALL_MINUTES / 2) * 60 * SAMPLE_RATE;
  const kept = isLong ? halve(samples) : samples;
  const view = createWav(kept.length, {
    format: MU_LAW,
    sampleRate: isLong ? SAMPLE_RATE / 2 : SAMPLE_RATE,
    bytesPerSample: 1,
  });
  kept.forEach((sample, index) => {
    view.setUint8(HEADER_BYTES + index, toMuLaw(toInt16(sample)));
  });
  return new Blob([view.buffer], { type: "audio/wav" });
}

const toInt16 = (sample: number) =>
  Math.round(Math.max(-1, Math.min(1, sample)) * MAX_INT16);

/** Averages each pair of samples, which halves the sample rate. */
function halve(samples: Float32Array): Float32Array {
  return Float32Array.from(
    { length: Math.floor(samples.length / 2) },
    (_, index) =>
      ((samples[index * 2] ?? 0) + (samples[index * 2 + 1] ?? 0)) / 2,
  );
}

/** The G.711 formula: a sign, the size of the step, and the place within it. */
function toMuLaw(sample: number): number {
  const sign = sample < 0 ? 0x80 : 0;
  const loudness = Math.min(Math.abs(sample), MU_LAW_LOUDEST) + MU_LAW_BIAS;
  const step = Math.floor(Math.log2(loudness)) - 7;
  const place = Math.floor(loudness / 2 ** (step + 3)) % 16;
  return 0xff - (sign + step * 16 + place);
}

interface WavFormat {
  format: number;
  sampleRate: number;
  bytesPerSample: number;
}

/** One channel, with the standard 44-byte header filled in. */
function createWav(dataBytes: number, wav: WavFormat): DataView<ArrayBuffer> {
  const { format, sampleRate, bytesPerSample } = wav;
  const view = new DataView(new ArrayBuffer(HEADER_BYTES + dataBytes));
  writeText(view, 0, "RIFF");
  view.setUint32(4, HEADER_BYTES - 8 + dataBytes, true);
  writeText(view, 8, "WAVEfmt ");
  view.setUint32(16, 16, true); // length of the format section
  view.setUint16(20, format, true);
  view.setUint16(22, 1, true); // channels
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, bytesPerSample * 8, true);
  writeText(view, 36, "data");
  view.setUint32(40, dataBytes, true);
  return view;
}

function writeText(view: DataView, offset: number, text: string): void {
  [...text].forEach((letter, index) => {
    view.setUint8(offset + index, letter.charCodeAt(0));
  });
}
