// @vitest-environment jsdom
import { NIROG_TERMS } from "@fixtures/nirogChhaya";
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
import { english } from "@/features/language/text/english";
import { bengali } from "@/features/language/text/bengali";
import { tamil } from "@/features/language/text/tamil";
import { promiseWith } from "@/features/verdict/testPromise";
import type { CheckedPromise } from "@/features/verdict/types";
import { installFakeMicrophone } from "@/features/pitch/fakeMicrophone";
import { MAX_PITCH_SECONDS } from "@/features/pitch/limits";
import { Home } from "./Home";

const PAY_ONCE: CheckedPromise = {
  promise: promiseWith({ yearsToPay: 1 }, { quote: "শুধু একবার" }),
  judgement: { verdict: "contradicts", probability: 0.97, factId: null },
  verdict: "contradicts",
  facts: surakshaPlus.facts.filter(({ id }) => id === "years_to_pay"),
};

const DEMO_TERMS = { life: SURAKSHA_TERMS, health: NIROG_TERMS };
const { start } = english;
const fetchMock = vi.fn();
const reply = (body: object, status = 200) => Response.json(body, { status });

const press = (name: string) =>
  act(async () => fireEvent.click(screen.getByRole("button", { name })));

const pickLanguage = (value: LanguageCode) =>
  act(async () =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } }),
  );

function openPage(address = ""): void {
  window.location.hash = address;
  render(<Home demoTerms={DEMO_TERMS} />);
}

/** jsdom follows links to a hash later, so the clock has to move. */
async function follow(name: string): Promise<void> {
  fireEvent.click(screen.getByRole("link", { name }));
  await act(() => vi.advanceTimersByTimeAsync(10));
}

const pickPolicy = () =>
  act(async () =>
    fireEvent.change(screen.getByLabelText(english.upload.choose), {
      target: {
        files: [new File(["pdf"], "a.pdf", { type: "application/pdf" })],
      },
    }),
  );

/** Lets waiting promises finish, without moving the clock. */
const settle = () => act(() => vi.advanceTimersByTimeAsync(0));

async function typePitch(text: string): Promise<void> {
  await press(start.typeInstead);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: text } });
  await press(start.check);
  await settle();
}

const heading = () => screen.getByRole("heading", { level: 1 }).textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
  fetchMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the demo", () => {
  it("takes a recording through to the verdict", async () => {
    const { stopTrack } = installFakeMicrophone();
    fetchMock
      .mockResolvedValueOnce(reply({ transcript: "শুধু একবার" }))
      .mockResolvedValueOnce(reply({ checked: [PAY_ONCE] }));
    openPage("demo");

    await press(start.record);
    await press(start.stop);
    await settle();

    expect(heading()).toBe(english.onlyOneAgainst);
    expect(screen.getByText(english.verdicts.contradicts)).toBeDefined();
    expect(stopTrack).toHaveBeenCalled();
  });

  it("stops by itself when time runs out", async () => {
    installFakeMicrophone();
    fetchMock.mockReturnValue(new Promise(() => undefined));
    openPage("demo");

    await press(start.record);
    for (let second = 0; second < MAX_PITCH_SECONDS; second += 1) {
      await act(() => vi.advanceTimersByTimeAsync(1000));
    }

    expect(screen.getByText("Writing down what you said")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when the visitor switches to typing", async () => {
    const { stopTrack } = installFakeMicrophone();
    openPage("demo");

    await press(start.record);
    await press(start.typeInstead);
    await settle();

    expect(stopTrack).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("turns the microphone off if permission comes too late", async () => {
    const { getUserMedia, stopTrack } = installFakeMicrophone();
    const stream = await getUserMedia();
    const permission = Promise.withResolvers();
    getUserMedia.mockReturnValue(permission.promise);
    openPage("demo");

    await press(start.record);
    await press(start.typeInstead);
    permission.resolve(stream);
    await settle();

    expect(stopTrack).toHaveBeenCalled();
  });

  it("does not pay for a silent recording", async () => {
    installFakeMicrophone(new Float32Array(100));
    openPage("demo");

    await press(start.record);
    await press(start.stop);
    await settle();

    expect(screen.getByText(/could not hear any words/)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says so when Saaras hears no words", async () => {
    installFakeMicrophone();
    fetchMock.mockResolvedValue(reply({ transcript: "" }));
    openPage("demo");

    await press(start.record);
    await press(start.stop);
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
    openPage("demo");

    await press(start.record);

    expect(screen.getByText(message)).toBeDefined();
  });

  it("checks typed text without transcribing it", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    openPage("demo");

    await typePitch("  Hello aunty  ");

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/check", {
      method: "POST",
      body: JSON.stringify({
        turns: [{ isAgent: true, text: "Hello aunty" }],
        terms: SURAKSHA_TERMS,
      }),
    });
    expect(heading()).toMatch(/no promises/);

    await press(english.tryAnother);
    expect(heading()).toBe(english.demo.title);
  });

  it("forgets the typed pitch once it has been checked", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    openPage("demo");

    await typePitch("Hello aunty");
    await press(english.tryAnother);

    expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("");
  });

  it("opens in the browser's language, and keeps it for the result", async () => {
    vi.stubGlobal("navigator", { languages: ["fr", "ta-IN", "en"] });
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    openPage("demo");

    await press(tamil.start.typeInstead);
    await press(tamil.start.fillExample);
    await press(tamil.start.check);
    await settle();

    expect(screen.getByRole("main").closest("[lang]")).toHaveProperty(
      "lang",
      "ta-IN",
    );
    expect(heading()).toBe(tamil.noPromises);
  });

  it("keeps the language the reader picked, whatever the agent speaks", async () => {
    fetchMock.mockResolvedValue(reply({ checked: [] }));
    openPage("demo");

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
    openPage("demo");

    await typePitch("Hello aunty");
    await pickLanguage("bn-IN");

    expect(screen.getByText(bengali.problems.offline)).toBeDefined();
  });

  it("does not send a pitch made of spaces", async () => {
    openPage("demo");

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
    openPage("demo");

    await typePitch("Hello aunty");

    expect(screen.getByText(message)).toBeDefined();
    expect(screen.getByDisplayValue("Hello aunty")).toBeDefined();
  });

  it("says so when the visitor is offline", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    openPage("demo");

    await typePitch("Hello aunty");

    expect(screen.getByText(/Check your internet connection/)).toBeDefined();
  });
});

describe("the questions", () => {
  const { ask, demo } = english;

  it("shows the ones for the kind of insurance that was picked", async () => {
    openPage("ask");
    expect(screen.getByText(ask.questions.life[0] ?? "")).toBeDefined();

    await press(demo.kinds.health);

    expect(screen.getByText(ask.questions.health[0] ?? "")).toBeDefined();
    expect(screen.queryByText(ask.questions.life[0] ?? "")).toBeNull();
  });

  it("answers them from the insurer's document for a known plan", async () => {
    fetchMock.mockResolvedValue(reply({ text: "a", audio: "bXAz" }));
    openPage("ask");
    const pick = (value: string) =>
      fireEvent.change(screen.getByLabelText(english.plans.which), {
        target: { value },
      });
    pick("jeevan_labh");

    expect(screen.getByText(/only 30% of your premiums/)).toBeDefined();
    expect(screen.getByText("UIN 512N304V03")).toBeDefined();
    expect(
      screen
        .getByRole("link", { name: english.plans.source })
        .getAttribute("href"),
    ).toContain("licindia.in");
    await press(english.listen);
    const [, request] = fetchMock.mock.calls[0] ?? [];
    expect(JSON.parse(request.body).plan).toBe("jeevan_labh");

    pick("");
    expect(screen.queryByText(/UIN/)).toBeNull();
  });

  it("has no plans to pick for health insurance", async () => {
    openPage("ask");
    await press(demo.kinds.health);

    expect(screen.queryByLabelText(english.plans.which)).toBeNull();
  });

  it("puts all of them in one message", () => {
    openPage("ask");

    const link = screen.getByRole("link", { name: english.openWhatsApp });
    const message = decodeURIComponent(link.getAttribute("href") ?? "");
    ask.questions.life.forEach((question, index) =>
      expect(message).toContain(`${index + 1}. ${question}`),
    );
    expect(message).toContain(ask.paper.life);
  });

  it("asks our server to read them aloud", async () => {
    fetchMock.mockResolvedValue(reply({ text: "a", audio: "bXAz" }));
    openPage("ask");

    await press(english.listen);

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      "/api/read",
      expect.objectContaining({
        body: JSON.stringify({
          language: "en-IN",
          style: "everyday",
          questions: "life",
        }),
      }),
    );
    // Stored sentences have no second style to switch to.
    expect(screen.queryByRole("button", { name: english.toFormal })).toBeNull();
  });
});

describe("choosing a mode", () => {
  const OWN = {
    insurer: "Himgiri Jeevan",
    planName: "Wealth Shield",
    yearsToPay: { value: 7, page: 1 },
  };

  it("starts with the choices, and opens the one that was picked", async () => {
    openPage();
    expect(heading()).toBe("Likh Ke Do");

    await follow(english.choices.demo.open);
    expect(heading()).toBe(english.demo.title);
    expect(screen.getByText("Suraksha Plus")).toBeDefined();

    await follow("Likh Ke Do");
    expect(screen.getByText(english.choices.own.title)).toBeDefined();
  });

  it("ignores an address it does not know", () => {
    openPage("nonsense");

    expect(heading()).toBe("Likh Ke Do");
  });

  it("shows the visitor's own result in the language of their agent", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: OWN }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [PAY_ONCE] }));
    openPage("own");
    await pickPolicy();
    await typePitch("শুধু একবার");

    expect(heading()).toBe(bengali.onlyOneAgainst);
  });

  it("asks for the policy before anything else", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: OWN }));
    openPage("own");
    expect(heading()).toBe(english.own.title);
    expect(screen.queryByRole("button", { name: start.record })).toBeNull();

    await pickPolicy();

    expect(heading()).toBe(english.glance.life);
    expect(screen.getByText("Wealth Shield")).toBeDefined();
    expect(screen.getByRole("button", { name: start.record })).toBeDefined();
  });

  it("answers what matters before asking for anything", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: SURAKSHA_TERMS }));
    openPage("own");
    await pickPolicy();

    expect(screen.getByText(/In total, you will pay ₹10,00,000/)).toBeDefined();
    expect(screen.getByLabelText(english.exit.received)).toBeDefined();
  });

  it("checks what the visitor tapped, in any order", async () => {
    const [likeFd, payOnce, , anyTime] = english.told.lines.life;
    fetchMock.mockResolvedValueOnce(reply({ terms: SURAKSHA_TERMS }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [PAY_ONCE] }));
    openPage("own");
    await pickPolicy();
    expect(screen.queryByRole("button", { name: start.check })).toBeNull();

    await press(payOnce ?? "");
    await press(anyTime ?? "");
    await press(likeFd ?? "");
    await press(anyTime ?? "");
    await press(start.check);
    await settle();

    const [, request] = fetchMock.mock.calls[1] ?? [];
    expect(JSON.parse(request.body).turns).toEqual([
      { isAgent: true, text: `${likeFd} ${payOnce}` },
    ]);
    expect(heading()).toBe(english.onlyOneAgainst);
  });

  it("keeps the taps and the day when a check fails", async () => {
    const [, payOnce = ""] = english.told.lines.life;
    fetchMock.mockResolvedValueOnce(reply({ terms: SURAKSHA_TERMS }));
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    openPage("own");
    await pickPolicy();
    fireEvent.change(screen.getByLabelText(english.exit.received), {
      target: { value: "2026-12-01" },
    });
    await press(payOnce);
    await press(start.check);
    await settle();

    expect(screen.getByText(english.problems.offline)).toBeDefined();
    expect(
      screen.getByRole("button", { name: payOnce, pressed: true }),
    ).toBeDefined();
    expect(
      screen.getByLabelText<HTMLInputElement>(english.exit.received).value,
    ).toBe("2026-12-01");
  });

  it("starts over with another policy", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: SURAKSHA_TERMS }));
    openPage("own");
    await pickPolicy();
    await press(english.tryAnother);

    expect(heading()).toBe(english.own.title);
    expect(screen.getByLabelText(english.upload.choose)).toBeDefined();
  });

  it("offers the health lines for a health policy", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: NIROG_TERMS }));
    openPage("own");
    await pickPolicy();

    expect(heading()).toBe(english.glance.health);
    expect(
      screen.getByRole("button", { name: english.told.lines.health[0] }),
    ).toBeDefined();
    expect(screen.queryByText(/In total/)).toBeNull();
  });

  it("keeps the policy and the result of each mode when switching", async () => {
    fetchMock.mockResolvedValueOnce(reply({ terms: OWN }));
    fetchMock.mockResolvedValueOnce(reply({ checked: [] }));
    openPage("own");
    await pickPolicy();
    await typePitch("Hello aunty");

    const [, request] = fetchMock.mock.calls[1] ?? [];
    expect(JSON.parse(request.body).terms).toEqual(OWN);
    expect(heading()).toMatch(/no promises/);

    await follow(english.modes.demo);
    expect(heading()).toBe(english.demo.title);
    expect(
      screen.getByRole("link", { name: english.modes.demo }),
    ).toHaveProperty("ariaCurrent", "page");

    await follow(english.modes.own);
    expect(heading()).toMatch(/no promises/);
    expect(screen.getByText(/paid for 7 years/)).toBeDefined();
  });
});
