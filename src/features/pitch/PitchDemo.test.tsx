// @vitest-environment jsdom
import { SURAKSHA_TERMS, surakshaPlus } from "@fixtures/surakshaPlus";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LanguageCode } from "@/features/language/languages";
import { bengali } from "@/features/language/text/bengali";
import { tamil } from "@/features/language/text/tamil";
import { promiseWith } from "@/features/verdict/testPromise";
import type { CheckedPromise } from "@/features/verdict/types";
import { installFakeMicrophone } from "./fakeMicrophone";
import { MAX_PITCH_SECONDS } from "./limits";
import { PitchDemo } from "./PitchDemo";

const PAY_ONCE: CheckedPromise = {
  promise: promiseWith({ yearsToPay: 1 }, { quote: "শুধু একবার" }),
  judgement: { verdict: "contradicts", probability: 0.97, factId: null },
  verdict: "contradicts",
  facts: surakshaPlus.facts.filter(({ id }) => id === "years_to_pay"),
};

const fetchMock = vi.fn();
const reply = (body: object, status = 200) => Response.json(body, { status });

const press = (name: string) =>
  act(async () => fireEvent.click(screen.getByRole("button", { name })));

const pickLanguage = (value: LanguageCode) =>
  act(async () =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } }),
  );

/** Lets waiting promises finish, without moving the clock. */
const settle = () => act(() => vi.advanceTimersByTimeAsync(0));

async function typePitch(text: string): Promise<void> {
  await press("Type it instead");
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
  await press("Check this pitch");
  await settle();
}

const heading = () => screen.getByRole("heading", { level: 1 }).textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("PitchDemo", () => {
  it("takes a recording through to the verdict", async () => {
    const { stopTrack } = installFakeMicrophone();
    fetchMock
      .mockResolvedValueOnce(reply({ transcript: "শুধু একবার" }))
      .mockResolvedValueOnce(reply({ checked: [PAY_ONCE] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    await press("Stop and check");
    await settle();

    expect(heading()).toMatch(bengali.onlyOneAgainst);
    expect(screen.getByText(bengali.verdicts.contradicts)).toBeDefined();
    expect(stopTrack).toHaveBeenCalled();
  });

  it("stops by itself when time runs out", async () => {
    installFakeMicrophone();
    fetchMock.mockReturnValue(new Promise(() => undefined));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    for (let second = 0; second < MAX_PITCH_SECONDS; second += 1) {
      await act(() => vi.advanceTimersByTimeAsync(1000));
    }

    expect(screen.getByText("Writing down what you said")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when the visitor switches to typing", async () => {
    const { stopTrack } = installFakeMicrophone();
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    await press("Type it instead");
    await settle();

    expect(stopTrack).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("turns the microphone off if permission comes too late", async () => {
    const { getUserMedia, stopTrack } = installFakeMicrophone();
    const stream = await getUserMedia();
    const permission = Promise.withResolvers();
    getUserMedia.mockReturnValue(permission.promise);
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    await press("Type it instead");
    permission.resolve(stream);
    await settle();

    expect(stopTrack).toHaveBeenCalled();
  });

  it("does not pay for a silent recording", async () => {
    installFakeMicrophone(new Float32Array(100));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    await press("Stop and check");
    await settle();

    expect(screen.getByText(/could not hear any words/)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says so when Saaras hears no words", async () => {
    installFakeMicrophone();
    fetchMock.mockResolvedValue(reply({ transcript: "" }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");
    await press("Stop and check");
    await settle();

    expect(screen.getByText(/could not hear any words/)).toBeDefined();
  });

  it.each([
    ["NotAllowedError", /microphone is blocked/],
    ["NotFoundError", /found no microphone/],
    ["SomethingNew", /cannot record here/],
  ])("explains %s", async (name, message) => {
    const { getUserMedia } = installFakeMicrophone();
    getUserMedia.mockRejectedValue(new DOMException("", name));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press("Record your pitch");

    expect(screen.getByText(message)).toBeDefined();
  });

  it("checks typed text without transcribing it", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("  Hello aunty  ");

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/check", {
      method: "POST",
      body: JSON.stringify({
        turns: [{ isAgent: true, text: "Hello aunty" }],
        terms: SURAKSHA_TERMS,
      }),
    });
    expect(heading()).toMatch(/no promises/);

    await press("Try another pitch");
    expect(heading()).toBe("Likh Ke Do");
  });

  it("forgets the typed pitch once it has been checked", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("Hello aunty");
    await press("Try another pitch");

    expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("");
  });

  it("opens in the browser's language, and keeps it for the result", async () => {
    vi.stubGlobal("navigator", { languages: ["fr", "ta-IN", "en"] });
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await press(tamil.start.typeInstead);
    await press(tamil.start.fillExample);
    await press(tamil.start.check);
    await settle();

    expect(screen.getByRole("main").lang).toBe("ta-IN");
    expect(heading()).toBe(tamil.noPromises);
  });

  it("keeps the language the reader picked, whatever the agent speaks", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await pickLanguage("bn-IN");
    await press(bengali.start.typeInstead);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "नमस्ते आंटी" },
    });
    await press(bengali.start.check);
    await settle();

    expect(heading()).toBe(bengali.noPromises);
  });

  it("words a problem again when the reader switches language", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("Hello aunty");
    await pickLanguage("bn-IN");

    expect(screen.getByText(bengali.problems.offline)).toBeDefined();
  });

  it("checks the pitch against the visitor's own policy", async () => {
    const own = {
      insurer: "Himgiri Jeevan",
      planName: "Wealth Shield",
      yearsToPay: { value: 7, page: 1 },
    };
    fetchMock.mockResolvedValueOnce(reply({ terms: own }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));
    render(<PitchDemo example={SURAKSHA_TERMS} />);
    const file = new File(["pdf"], "a.pdf", { type: "application/pdf" });

    await act(async () =>
      fireEvent.change(screen.getByLabelText("Choose a PDF or photos"), {
        target: { files: [file] },
      }),
    );
    await typePitch("Hello aunty");

    const [, request] = fetchMock.mock.calls[1] ?? [];
    expect(JSON.parse(request.body).terms).toEqual(own);
    expect(screen.getByText(/paid for 7 years/)).toBeDefined();
  });

  it("does not send a pitch made of spaces", async () => {
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("   ");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["a busy Sarvam", () => reply({ error: "" }, 503), /Sarvam is busy/],
    [
      "the host's rate limit page",
      () => new Response("<html>", { status: 429 }),
      /lot of tries/,
    ],
    ["a crash page", () => new Response("<html>", { status: 500 }), /our side/],
  ])("shows %s", async (_, response, message) => {
    fetchMock.mockResolvedValue(response());
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("Hello aunty");

    expect(screen.getByText(message)).toBeDefined();
    expect(screen.getByDisplayValue("Hello aunty")).toBeDefined();
  });

  it("says so when the visitor is offline", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<PitchDemo example={SURAKSHA_TERMS} />);

    await typePitch("Hello aunty");

    expect(screen.getByText(/Check your internet connection/)).toBeDefined();
  });
});
