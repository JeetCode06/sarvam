// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LanguageCode } from "./languages";
import { ListenToResult } from "./ListenToResult";

const report = { findings: [], unmentionedIds: [] };
const fetchMock = vi.fn();

function Listener() {
  const [language, setLanguage] = useState<LanguageCode>("bn-IN");
  return (
    <ListenToResult
      report={report}
      language={language}
      onChooseLanguage={setLanguage}
    />
  );
}

const listen = () =>
  act(async () =>
    fireEvent.click(screen.getByRole("button", { name: /Listen/ })),
  );
const player = () => screen.queryByLabelText("The result, read aloud");

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  render(<Listener />);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ListenToResult", () => {
  it("asks for the language of the pitch and plays it", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ text: "কাগজ বলছে", audio: "bXAz" }),
    );

    await listen();

    expect(JSON.parse(fetchMock.mock.calls[0]?.[1].body)).toEqual({
      language: "bn-IN",
      style: "everyday",
      report,
    });
    expect(player()?.getAttribute("src")).toBe("data:audio/mpeg;base64,bXAz");
    expect(
      screen.getByText("কাগজ বলছে").closest("[lang]")?.getAttribute("lang"),
    ).toBe("bn-IN");
  });

  it("removes the old voice when the language changes", async () => {
    fetchMock.mockResolvedValue(Response.json({ text: "a", audio: "bXAz" }));
    await listen();

    fireEvent.change(screen.getByLabelText("Hear this in"), {
      target: { value: "hi-IN" },
    });

    expect(player()).toBeNull();
  });

  it("offers fewer English words, in the listener's own language", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(Response.json({ text: "a", audio: "bXAz" })),
    );
    const press = (name: RegExp) =>
      act(async () => fireEvent.click(screen.getByRole("button", { name })));
    await listen();

    await press(/কম ইংরেজি শব্দে শুনুন/);
    await press(/রোজকার কথায় শুনুন/);

    const styles = fetchMock.mock.calls.map(
      ([, request]) => JSON.parse(request.body).style,
    );
    expect(styles).toEqual(["everyday", "formal", "everyday"]);
  });

  it("offers no switch in English", async () => {
    fetchMock.mockResolvedValue(Response.json({ text: "a", audio: "bXAz" }));
    fireEvent.change(screen.getByLabelText("Hear this in"), {
      target: { value: "en-IN" },
    });

    await listen();

    expect(screen.queryByRole("button", { name: /formal/ })).toBeNull();
  });

  it("cannot be pressed twice while it loads", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    await listen();

    const button = screen.getByRole("button", { name: "আওয়াজ তৈরি হচ্ছে" });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("shows what went wrong and lets the visitor retry", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "Sarvam is busy" }, { status: 502 }),
    );

    await listen();

    expect(screen.getByRole("alert").textContent).toBe("Sarvam is busy");
    expect(screen.getByRole("button", { name: /Listen/ })).toBeDefined();
  });
});
