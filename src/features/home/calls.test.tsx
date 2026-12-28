// @vitest-environment jsdom
import { NIROG_TERMS } from "@fixtures/nirogChhaya";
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
import { DEMO_CALLS } from "@/features/pitch/demoCalls";
import { installFakeMicrophone } from "@/features/pitch/fakeMicrophone";
import {
  DEMO_PATIENCE_MS,
  MAX_CALL_FILE_BYTES,
  MAX_CALL_MINUTES,
  MAX_PITCH_SECONDS,
} from "@/features/pitch/limits";
import { Home } from "./Home";
import type { Turn } from "@/features/pitch/turns";
import { SAMPLE_RATE } from "@/features/pitch/wav";

const DEMO_TERMS = { life: SURAKSHA_TERMS, health: NIROG_TERMS };
const { call, demo, problems, savedCall, upload: policy } = english;
const TURNS: Turn[] = [
  { isAgent: false, text: "Is it guaranteed?" },
  { isAgent: true, text: "Yes, of course." },
];

const fetchMock = vi.fn();
const reply = (body: object, status = 200) => Response.json(body, { status });
const speech = (seconds: number) =>
  new Float32Array(seconds * SAMPLE_RATE).fill(0.5);
const recording = () => new File(["audio"], "call.m4a", { type: "audio/mp4" });

const pick = (label: string, file: File) =>
  act(async () =>
    fireEvent.change(screen.getByLabelText(label), {
      target: { files: [file] },
    }),
  );

/** A policy has to be there before a recording can be checked. */
async function upload(file = recording()): Promise<void> {
  window.location.hash = "own";
  render(<Home demoTerms={DEMO_TERMS} />);
  const pdf = new File(["pdf"], "a.pdf", { type: "application/pdf" });
  await pick(policy.choose, pdf);
  fetchMock.mockClear();
  await pick(call.choose, file);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
  fetchMock.mockReset();
  fetchMock.mockResolvedValueOnce(reply({ terms: SURAKSHA_TERMS }));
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
    expect(screen.getByText(call.sorting)).toBeDefined();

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
    fetchMock.mockResolvedValueOnce(response);

    await upload();

    expect(screen.getByText(message)).toBeDefined();
  });
});

describe("the call in the demo", () => {
  async function checkDemoCall(kind = demo.kinds.life): Promise<void> {
    window.location.hash = "demo";
    render(<Home demoTerms={DEMO_TERMS} />);
    fireEvent.click(screen.getByRole("button", { name: kind }));
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: demo.check })),
    );
  }

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("is checked like any other call", async () => {
    fetchMock.mockResolvedValueOnce(new Response("audio"));
    fetchMock.mockResolvedValueOnce(reply({ turns: TURNS }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));

    await checkDemoCall();

    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual([
      "/demo-call.mp3",
      "/api/call",
      "/api/check",
    ]);
    expect(screen.getByText("Yes, of course.")).toBeDefined();
    expect(screen.queryByText(savedCall)).toBeNull();
  });

  /** The turns that were sent to be checked. */
  const turnsChecked = (): Turn[] =>
    JSON.parse(fetchMock.mock.calls.at(-1)?.[1].body).turns;

  it("uses the saved words when Sarvam fails, and says so", async () => {
    fetchMock.mockResolvedValueOnce(new Response("audio"));
    fetchMock.mockResolvedValueOnce(reply({ error: "" }, 503));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));

    await checkDemoCall();

    expect(turnsChecked()).toEqual(DEMO_CALLS.life.savedTurns);
    expect(screen.getByText(savedCall)).toBeDefined();
  });

  it("does not wait long for Sarvam", async () => {
    vi.useFakeTimers();
    fetchMock.mockResolvedValueOnce(new Response("audio"));
    fetchMock.mockReturnValueOnce(new Promise(() => undefined));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));

    await checkDemoCall(demo.kinds.health);
    expect(screen.getByText(call.sorting)).toBeDefined();
    await act(() => vi.advanceTimersByTimeAsync(DEMO_PATIENCE_MS));
    vi.useRealTimers();

    expect(turnsChecked()).toEqual(DEMO_CALLS.health.savedTurns);
    expect(screen.getByText(savedCall)).toBeDefined();
  });

  it("says so when the visitor is offline", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await checkDemoCall();

    expect(screen.getByText(problems.offline)).toBeDefined();
  });

  it("has its own call and policy for health insurance", async () => {
    fetchMock.mockResolvedValueOnce(new Response("audio"));
    fetchMock.mockResolvedValueOnce(reply({ turns: TURNS }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));

    await checkDemoCall(demo.kinds.health);

    const [[callPath], , [, request]] = fetchMock.mock.calls as [
      [string],
      unknown,
      [string, { body: string }],
    ];
    expect(callPath).toBe("/demo-call-health.mp3");
    expect(JSON.parse(request.body).terms).toEqual(NIROG_TERMS);
  });

  it("says so when the file cannot be fetched", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 404 }));

    await checkDemoCall();

    expect(screen.getByText(problems.offline)).toBeDefined();
  });
});
