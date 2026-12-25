// @vitest-environment jsdom
import { surakshaPlus } from "@fixtures/surakshaPlus";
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
import { tamil } from "@/features/language/text/tamil";
import type { LanguageCode } from "@/features/language/languages";
import { PitchResult } from "./PitchResult";
import { promiseWith } from "./testPromise";

const MEANING = "You pay only once.";
const fetchMock = vi.fn();

const choose = (value: LanguageCode) =>
  act(async () =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } }),
  );

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  render(
    <PitchResult
      transcript="শুধু একবার premium দেবেন"
      checked={[
        {
          promise: promiseWith(
            { yearsToPay: 1 },
            { quote: "শুধু একবার", meaningInEnglish: MEANING },
          ),
          judgement: { verdict: "contradicts", probability: 1, factId: null },
          verdict: "contradicts",
          facts: surakshaPlus.facts.filter(({ id }) => id === "years_to_pay"),
        },
      ]}
      policy={surakshaPlus}
      onStartAgain={vi.fn()}
    />,
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PitchResult", () => {
  it("opens in the language of the pitch, with no English in the way", () => {
    expect(screen.getByRole("main").lang).toBe("bn-IN");
    expect(screen.getByText(bengali.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText(/10 বছর ধরে/)).toBeDefined();
    expect(screen.queryByText(MEANING)).toBeNull();
  });

  it("shows the English meaning without paying for a translation", async () => {
    await choose("en-IN");

    expect(screen.getByText(english.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText(MEANING)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("translates the meaning once for a third language", async () => {
    fetchMock.mockResolvedValue(Response.json({ lines: ["ஒரு முறை"] }));

    await choose("ta-IN");
    await choose("bn-IN");
    await choose("ta-IN");

    expect(screen.getByText(tamil.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText("ஒரு முறை")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to the English meaning when translation fails", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));

    await choose("ta-IN");

    expect(screen.getByText(MEANING)).toBeDefined();
  });

  it("tries again when the reader picks a language that failed", async () => {
    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json({ lines: ["ஒரு முறை"] }));

    await choose("ta-IN");
    await choose("bn-IN");
    await choose("ta-IN");

    expect(screen.getByText("ஒரு முறை")).toBeDefined();
  });

  it("says a translation is coming instead of showing English", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    await choose("ta-IN");

    expect(screen.getByText(tamil.translating)).toBeDefined();
    expect(screen.queryByText(MEANING)).toBeNull();
  });
});
