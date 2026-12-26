// @vitest-environment jsdom
import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { english } from "@/features/language/text/english";
import { installFakeMicrophone } from "./fakeMicrophone";
import {
  MAX_CALL_FILE_BYTES,
  MAX_CALL_MINUTES,
  MAX_PITCH_SECONDS,
} from "./limits";
import { PitchDemo } from "./PitchDemo";
import type { Turn } from "./turns";
import { SAMPLE_RATE } from "./wav";

const { call, problems } = english;
const TURNS: Turn[] = [
  { isAgent: false, text: "Is it guaranteed?" },
  { isAgent: true, text: "Yes, of course." },
];

const fetchMock = vi.fn();
const reply = (body: object, status = 200) => Response.json(body, { status });
const speech = (seconds: number) =>
  new Float32Array(seconds * SAMPLE_RATE).fill(0.5);
const recording = () => new File(["audio"], "call.m4a", { type: "audio/mp4" });

async function upload(file = recording()): Promise<void> {
  render(<PitchDemo example={SURAKSHA_TERMS} />);
  await act(async () =>
    fireEvent.change(screen.getByLabelText(call.choose), {
      target: { files: [file] },
    }),
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  installFakeMicrophone(speech(MAX_PITCH_SECONDS + 5));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("uploading a recorded conversation", () => {
  it("sends all of it, and checks who said what", async () => {
    fetchMock.mockResolvedValueOnce(reply({ turns: TURNS }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));

    await upload();

    const [callPath, heard] = fetchMock.mock.calls[0] ?? [];
    const [checkPath, checked] = fetchMock.mock.calls[1] ?? [];
    expect([callPath, checkPath]).toEqual(["/api/call", "/api/check"]);
    expect(heard.body.get("audio").size).toBeGreaterThan(
      MAX_PITCH_SECONDS * SAMPLE_RATE,
    );
    expect(JSON.parse(checked.body).turns).toEqual(TURNS);
    expect(screen.getByText("Yes, of course.")).toBeDefined();
  });

  it("says what it is doing, then shows what it heard", async () => {
    const heard = Promise.withResolvers<Response>();
    fetchMock.mockReturnValueOnce(heard.promise);
    fetchMock.mockReturnValueOnce(new Promise(() => undefined));

    await upload();
    expect(screen.getByRole("status").textContent).toBe(call.sorting);

    await act(async () => heard.resolve(reply({ turns: TURNS })));
    expect(screen.getByText("Is it guaranteed?")).toBeDefined();
  });

  it("does not send a recording that is too long", async () => {
    installFakeMicrophone(speech(MAX_CALL_MINUTES * 60 + 1));

    await upload();

    expect(screen.getByText(problems.callTooLong)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not open a file that a phone cannot hold", async () => {
    const huge = recording();
    Object.defineProperty(huge, "size", { value: MAX_CALL_FILE_BYTES + 1 });

    await upload(huge);

    expect(screen.getByText(problems.callTooLong)).toBeDefined();
  });

  it("explains a file that is not a recording", async () => {
    vi.stubGlobal(
      "OfflineAudioContext",
      class {
        decodeAudioData = () => Promise.reject(new Error("not audio"));
      },
    );

    await upload();

    expect(screen.getByText(problems.unreadable)).toBeDefined();
  });

  it.each([
    [reply({ turns: [] }), problems.nothingHeard],
    [reply({ error: "" }, 400), problems.unreadable],
    [reply({ error: "" }, 429), problems.tooManyTries],
    [reply({ error: "" }, 500), problems.ours],
  ])("explains what went wrong, case %#", async (response, message) => {
    fetchMock.mockResolvedValue(response);

    await upload();

    expect(screen.getByText(message)).toBeDefined();
  });
});
