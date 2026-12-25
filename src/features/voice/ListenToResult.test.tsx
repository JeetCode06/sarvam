// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ListenToResult } from "./ListenToResult";

const report = { findings: [], unmentionedIds: [] };
const fetchMock = vi.fn();

const listen = () =>
  act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Listen" })),
  );
const player = () => screen.queryByLabelText("The result, read aloud");

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  render(<ListenToResult report={report} firstLanguage="bn-IN" />);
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
      report,
    });
    expect(player()?.getAttribute("src")).toBe("data:audio/mpeg;base64,bXAz");
    expect(screen.getByText("কাগজ বলছে").lang).toBe("bn-IN");
  });

  it("removes the old voice when the language changes", async () => {
    fetchMock.mockResolvedValue(Response.json({ text: "a", audio: "bXAz" }));
    await listen();

    fireEvent.change(screen.getByLabelText("Hear this in"), {
      target: { value: "hi-IN" },
    });

    expect(player()).toBeNull();
  });

  it("cannot be pressed twice while it loads", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    await listen();

    const button = screen.getByRole("button", { name: "Preparing the voice" });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("shows what went wrong and lets the visitor retry", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "Sarvam is busy" }, { status: 502 }),
    );

    await listen();

    expect(screen.getByRole("alert").textContent).toBe("Sarvam is busy");
    expect(screen.getByRole("button", { name: "Listen" })).toBeDefined();
  });
});
