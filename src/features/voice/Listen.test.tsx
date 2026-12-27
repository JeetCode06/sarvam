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
import { bengali } from "@/features/language/text/bengali";
import { english } from "@/features/language/text/english";
import type { LanguageCode } from "@/features/language/languages";
import { Listen } from "./Listen";

const report = { findings: [], unmentionedIds: [] };
const fetchMock = vi.fn();

const show = (language: LanguageCode = "bn-IN") => (
  <Listen
    path="/api/speak"
    content={{ report, terms: SURAKSHA_TERMS }}
    language={language}
    hasStyles
  />
);

const listen = () =>
  act(async () =>
    fireEvent.click(screen.getByRole("button", { name: bengali.listen })),
  );
const player = () => screen.queryByLabelText(bengali.voice);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Listen", () => {
  it("asks for the language of the pitch and plays it", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ text: "কাগজ বলছে", audio: "bXAz" }),
    );

    render(show());
    await listen();

    expect(JSON.parse(fetchMock.mock.calls[0]?.[1].body)).toEqual({
      language: "bn-IN",
      style: "everyday",
      report,
      terms: SURAKSHA_TERMS,
    });
    expect(player()?.getAttribute("src")).toBe("data:audio/mpeg;base64,bXAz");
    expect(screen.getByText("কাগজ বলছে")).toBeDefined();
  });

  it("removes the old voice when the language changes", async () => {
    fetchMock.mockResolvedValue(Response.json({ text: "a", audio: "bXAz" }));
    const { rerender } = render(show());
    await listen();

    rerender(show("hi-IN"));

    expect(player()).toBeNull();
  });

  it("offers fewer English words, in the listener's own language", async () => {
    fetchMock.mockImplementation(() =>
      Promise.resolve(Response.json({ text: "a", audio: "bXAz" })),
    );
    const press = (name: string) =>
      act(async () => fireEvent.click(screen.getByRole("button", { name })));
    render(show());
    await listen();

    await press(bengali.toFormal);
    await press(bengali.toEveryday);

    const styles = fetchMock.mock.calls.map(
      ([, request]) => JSON.parse(request.body).style,
    );
    expect(styles).toEqual(["everyday", "formal", "everyday"]);
  });

  it("offers no switch in English", async () => {
    fetchMock.mockResolvedValue(Response.json({ text: "a", audio: "bXAz" }));
    render(show("en-IN"));

    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: english.listen })),
    );

    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("cannot be pressed twice while it loads", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    render(show());
    await listen();

    const button = screen.getByRole("button", { name: bengali.preparing });
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("shows what went wrong and lets the visitor retry", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "" }, { status: 503 }));

    render(show());
    await listen();

    expect(screen.getByRole("alert").textContent).toBe(bengali.problems.busy);
    expect(screen.getByRole("button", { name: bengali.listen })).toBeDefined();
  });
});
