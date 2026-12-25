import { MAX_PITCH_SECONDS } from "./limits";

/** Sarvam's docs recommend 16 kHz. */
const SAMPLE_RATE = 16_000;
const BYTES_PER_SAMPLE = 2;
const HEADER_BYTES = 44;
const MAX_INT16 = 32_767;
const QUIETEST_SPEECH = 0.01;

/**
 * Browsers record in different formats (WebM in Chrome, MP4 in Safari), so we
 * send every recording as the same plain WAV.
 */
export async function readSamples(recording: Blob): Promise<Float32Array> {
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const audio = await context.decodeAudioData(await recording.arrayBuffer());
  return audio.getChannelData(0).slice(0, MAX_PITCH_SECONDS * SAMPLE_RATE);
}

export function isSilent(samples: Float32Array): boolean {
  return samples.every((sample) => Math.abs(sample) < QUIETEST_SPEECH);
}

export function encodeWav(samples: Float32Array): Blob {
  const dataBytes = samples.length * BYTES_PER_SAMPLE;
  const view = new DataView(new ArrayBuffer(HEADER_BYTES + dataBytes));
  writeHeader(view, dataBytes);

  samples.forEach((sample, index) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    const offset = HEADER_BYTES + index * BYTES_PER_SAMPLE;
    view.setInt16(offset, Math.round(clamped * MAX_INT16), true);
  });

  return new Blob([view.buffer], { type: "audio/wav" });
}

/** The standard 44-byte header for one channel of 16-bit PCM. */
function writeHeader(view: DataView, dataBytes: number): void {
  writeText(view, 0, "RIFF");
  view.setUint32(4, HEADER_BYTES - 8 + dataBytes, true);
  writeText(view, 8, "WAVEfmt ");
  view.setUint32(16, 16, true); // length of the format section
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // channels
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * BYTES_PER_SAMPLE, true);
  view.setUint16(32, BYTES_PER_SAMPLE, true);
  view.setUint16(34, BYTES_PER_SAMPLE * 8, true);
  writeText(view, 36, "data");
  view.setUint32(40, dataBytes, true);
}

function writeText(view: DataView, offset: number, text: string): void {
  [...text].forEach((letter, index) => {
    view.setUint8(offset + index, letter.charCodeAt(0));
  });
}
