// @vitest-environment jsdom
import { surakshaPlus } from "@fixtures/surakshaPlus";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { english } from "@/features/language/text/english";
import { promiseWith } from "@/features/verdict/testPromise";
import type { CheckedPromise, Verdict } from "@/features/verdict/types";
import { findAgainst } from "./findAgainst";
import { ReturnPolicy } from "./ReturnPolicy";

const factsCalled = (...ids: string[]) =>
  surakshaPlus.facts.filter(({ id }) => ids.includes(id));

const { exit } = english;

interface PageProps {
  against: typeof surakshaPlus.facts;
  language: LanguageCode;
}

/** Stands in for the page, which remembers the day. */
function Page({ against, language }: Readonly<PageProps>) {
  const [received, setReceived] = useState("");
  return (
    <ReturnPolicy
      policy={surakshaPlus}
      against={against}
      received={received}
      onReceive={setReceived}
      language={language}
    />
  );
}

function openPage(against = factsCalled("years_to_pay")) {
  const page = (language: LanguageCode) => (
    <Page against={against} language={language} />
  );
  const { rerender } = render(page("en-IN"));
  return (language: LanguageCode) => rerender(page(language));
}

const pickDay = (value: string) =>
  fireEvent.change(screen.getByLabelText(exit.received), { target: { value } });

const letter = () => screen.queryByRole<HTMLTextAreaElement>("textbox")?.value;
const answer = () => screen.getByRole("status").textContent;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-26T06:00:00Z") });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ReturnPolicy", () => {
  it("says nothing about time until a day is picked", () => {
    openPage();

    expect(answer()).toBe("");
    expect(letter()).toBeUndefined();
  });

  it("counts the days left and fills in the letter", () => {
    openPage();
    pickDay("2026-12-20");

    expect(answer()).toBe("23 days left. Return it by 18 January 2027.");
    expect(letter()).toContain("To: Bharosa Jeevan");
    expect(letter()).toContain("Plan: Suraksha Plus");
    expect(letter()).toContain("document on: 20 December 2026");
    expect(letter()).toContain(exit.letter.toldDifferently);
    expect(letter()).toContain(
      "- Premiums must be paid every year for 10 years.",
    );
  });

  it("does not say the agent was wrong when nothing disagrees", () => {
    openPage([]);
    pickDay("2026-12-20");

    expect(letter()).toContain(exit.letter.disagree);
    expect(letter()).not.toContain(exit.letter.policySays);
  });

  it.each([
    ["2026-11-28", "1 day left. Return it by 27 December 2026."],
    ["2026-11-27", exit.lastDay],
  ])("still offers the letter for %s", (day, words) => {
    openPage();
    pickDay(day);

    expect(answer()).toBe(words);
    expect(letter()).toBeDefined();
  });

  it.each([
    ["2026-11-26", exit.over],
    ["2026-12-27", exit.future],
    ["9999-01-01", exit.future],
  ])("offers no letter for %s", (day, words) => {
    openPage();
    pickDay(day);

    expect(answer()).toBe(words);
    expect(letter()).toBeUndefined();
  });

  it("explains the English letter in the reader's language", () => {
    const switchTo = openPage();
    pickDay("2026-12-20");
    switchTo("hi-IN");
    const hindi = PAGE_TEXT["hi-IN"].exit;

    expect(letter()).toContain(exit.letter.request);
    expect(screen.getByText(hindi.readIt)).toBeDefined();
    expect(screen.getByText(/प्रीमियम 10 साल तक हर साल/)).toBeDefined();
  });

  it("puts the visitor's changes in the email", () => {
    openPage();
    pickDay("2026-12-20");
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Name: Asha & Ravi" },
    });

    const link = screen.getByRole("link", { name: exit.email });
    expect(link.getAttribute("href")).toContain(
      "body=Name%3A%20Asha%20%26%20Ravi",
    );
  });
});

describe("findAgainst", () => {
  const checked = (verdict: Verdict, ...ids: string[]): CheckedPromise => ({
    promise: promiseWith({}),
    judgement: { verdict: "matches", probability: 0.97, factId: null },
    verdict,
    facts: factsCalled(...ids),
  });

  it("lists each policy line once, and only where the agent was wrong", () => {
    const against = findAgainst([
      checked("contradicts", "returns"),
      checked("contradicts", "returns"),
      checked("matches", "premium"),
      checked("not_sure"),
    ]);
    expect(against.map(({ id }) => id)).toEqual(["returns"]);
  });
});
