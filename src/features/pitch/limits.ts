/** Sarvam's instant transcription takes 30 seconds, so we stop a little early. */
export const MAX_PITCH_SECONDS = 29;

export const MAX_TYPED_LENGTH = 1500;

/** A fast speaker says about 1,100 characters a minute. */
export const MAX_TRANSCRIPT_LENGTH = 12_000;
export const MAX_TURNS = 500;

/** A 29 second WAV is under 1 MB. Vercel refuses bodies over 4.5 MB. */
export const MAX_AUDIO_BYTES = 2_000_000;

export const MAX_CALL_MINUTES = 8;

/** Stops a phone from opening a file it has no memory for. */
export const MAX_CALL_FILE_BYTES = 100_000_000;

/** encodeCall keeps the longest call just under this. */
export const MAX_CALL_BYTES = 3_900_000;

/** The demo call normally takes about 10 seconds to write down. */
export const DEMO_PATIENCE_MS = 25_000;
