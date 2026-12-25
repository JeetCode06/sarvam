import { vi } from "vitest";

/** Stands in for the browser's microphone and audio decoder in tests. */
export function installFakeMicrophone(samples = new Float32Array([0.5])) {
  const stopTrack = vi.fn();
  const getUserMedia = vi.fn().mockResolvedValue({
    getTracks: () => [{ stop: stopTrack }],
  });

  class FakeRecorder {
    state = "inactive";
    ondataavailable?: (event: { data: Blob }) => void;
    constructor(readonly stream: MediaStream) {}
    start() {
      this.state = "recording";
    }
    stop() {
      this.state = "inactive";
      this.ondataavailable?.({ data: new Blob(["audio"]) });
    }
  }

  vi.stubGlobal("navigator", {
    languages: ["en-IN"],
    mediaDevices: { getUserMedia },
  });
  vi.stubGlobal("MediaRecorder", FakeRecorder);
  vi.stubGlobal(
    "OfflineAudioContext",
    class {
      decodeAudioData = () => ({ getChannelData: () => samples });
    },
  );
  return { stopTrack, getUserMedia };
}
