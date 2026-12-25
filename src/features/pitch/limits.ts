/** Sarvam's instant transcription takes 30 seconds, so we stop a little early. */
export const MAX_PITCH_SECONDS = 29;

export const MAX_TRANSCRIPT_LENGTH = 1500;

/** A 29 second WAV is under 1 MB. Vercel refuses bodies over 4.5 MB. */
export const MAX_AUDIO_BYTES = 2_000_000;
