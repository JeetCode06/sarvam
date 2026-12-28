// @vitest-environment jsdom
import { SURAKSHA_TERMS, surakshaPlus } from "@fixtures/surakshaPlus";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bengali } from "@/features/language/text/bengali";
import { english } from "@/features/language/text/english";
import { tamil } from "@/features/language/text/tamil";
import { LanguagePicker } from "@/features/language/LanguagePicker";
import type { LanguageCode } from "@/features/language/languages";
import { agentAlone } from "@/features/pitch/turns";
import { PitchResult } from "./PitchResult";
import { promiseWith } from "./testPromise";
import type { CheckedPromise } from "./types";

const MEANING = "You pay only once.";
const fetchMock = vi.fn();

const choose = (value: LanguageCode) =>
  act(async () =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } }),
  );

const CHECKED: CheckedPromise[] = [
  {
    promise: promiseWith(
      { yearsToPay: 1 },
      { quote: "শুধু একবার", meaningInEnglish: MEANING },
    ),
    judgement: { verdict: "contradicts", probability: 1, factId: null },
    verdict: "contradicts",
    facts: surakshaPlus.facts.filter(({ id }) => id === "years_to_pay"),
  },
];

/** Stands in for the start page, which remembers the reader's language. */
function Result({ openIn }: Readonly<{ openIn: LanguageCode }>) {
  const [language, setLanguage] = useState(openIn);
  return (
    <div lang={language}>
      <LanguagePicker language={language} onChoose={setLanguage} />
      <PitchResult
        isSaved={false}
        turns={agentAlone("শুধু একবার premium দেবেন")}
        checked={CHECKED}
        terms={SURAKSHA_TERMS}
        language={language}
        received=""
        onReceive={vi.fn()}
        onStartAgain={vi.fn()}
      />
    </div>
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("scrollTo", vi.fn());
  fetchMock.mockReset();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PitchResult", () => {
  it("shows no English to a reader of the pitch's language", () => {
    render(<Result openIn="bn-IN" />);

    expect(screen.getByText(bengali.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText(/10 বছর ধরে/)).toBeDefined();
    expect(screen.queryByText(MEANING)).toBeNull();
  });

  it("shows a conversation with names, and the question behind an answer", () => {
    const question = "কতবার দিতে হবে?";
    render(
      <PitchResult
        isSaved={false}
        turns={[
          { isAgent: false, text: question },
          { isAgent: true, text: "শুধু একবার।" },
        ]}
        checked={CHECKED}
        terms={SURAKSHA_TERMS}
        language="bn-IN"
        received=""
        onReceive={vi.fn()}
        onStartAgain={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(
      [bengali.call.customer, bengali.call.agent],
    );
    expect(screen.getAllByText(question)).toHaveLength(2);
  });

  it("shows the English meaning without paying for a translation", async () => {
    render(<Result openIn="bn-IN" />);
    await choose("en-IN");

    expect(screen.getByText(english.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText(MEANING)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("translates the meaning once for a third language", async () => {
    fetchMock.mockResolvedValue(Response.json({ lines: ["ஒரு முறை"] }));

    render(<Result openIn="bn-IN" />);
    await choose("ta-IN");
    await choose("bn-IN");
    await choose("ta-IN");

    expect(screen.getByText(tamil.verdicts.contradicts)).toBeDefined();
    expect(screen.getByText("ஒரு முறை")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to the English meaning when translation fails", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));

    render(<Result openIn="bn-IN" />);
    await choose("ta-IN");

    expect(screen.getByText(MEANING)).toBeDefined();
  });

  it("tries again when the reader picks a language that failed", async () => {
    fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json({ lines: ["ஒரு முறை"] }));

    render(<Result openIn="bn-IN" />);
    await choose("ta-IN");
    await choose("bn-IN");
    await choose("ta-IN");

    expect(screen.getByText("ஒரு முறை")).toBeDefined();
  });

  it("says a translation is coming instead of showing English", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    render(<Result openIn="bn-IN" />);
    await choose("ta-IN");

    expect(screen.getByText(tamil.translating)).toBeDefined();
    expect(screen.queryByText(MEANING)).toBeNull();
  });

  it("translates at once when it opens in another language", async () => {
    fetchMock.mockResolvedValue(Response.json({ lines: ["ஒரு முறை"] }));

    await act(async () => render(<Result openIn="ta-IN" />));

    expect(screen.getByText("ஒரு முறை")).toBeDefined();
  });
});
