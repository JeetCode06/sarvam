import { describe, expect, it } from "vitest";
import {
  daysLeft,
  isFuture,
  lastDayToReturn,
  todayInIndia,
  writeDay,
} from "./freeLook";

describe("lastDayToReturn", () => {
  it.each([
    ["2026-12-01", "2026-12-30"],
    ["2026-12-26", "2027-01-24"],
    ["2028-02-10", "2028-03-10"],
  ])("counts %s as day 1 and ends on %s", (received, last) => {
    expect(lastDayToReturn(received)).toBe(last);
  });
});

describe("daysLeft", () => {
  it.each([
    ["2026-12-26", 29],
    ["2026-11-28", 1],
    ["2026-11-27", 0],
    ["2026-11-26", -1],
  ])("for a policy received on %s is %i", (received, days) => {
    expect(daysLeft(received, "2026-12-26")).toBe(days);
  });
});

describe("todayInIndia", () => {
  it("is already tomorrow late in the evening elsewhere", () => {
    expect(todayInIndia(new Date("2026-12-26T18:29:00Z"))).toBe("2026-12-26");
    expect(todayInIndia(new Date("2026-12-26T18:30:00Z"))).toBe("2026-12-27");
  });
});

describe("writeDay", () => {
  it("uses the month of the language and the digits of the rest of the page", () => {
    expect(writeDay("2027-01-08", "en-IN")).toBe("8 January 2027");
    expect(writeDay("2027-01-08", "bn-IN")).toMatch(/^8 জানু.*2027$/);
    expect(writeDay("2027-01-08", "mr-IN")).toMatch(/^8 .*2027$/);
    expect(writeDay("2027-01-08", "od-IN")).toMatch(/ଜାନୁଆରୀ.*2027/);
    expect(writeDay("2027-01-08", "ml-IN")).toMatch(/2027.*ജനുവരി.*8/);
  });
});

describe("isFuture", () => {
  it.each([
    ["2026-12-25", false],
    ["2026-12-26", false],
    ["2026-12-27", true],
    ["10000-01-01", true],
  ])("for %s is %s", (day, expected) => {
    expect(isFuture(day, "2026-12-26")).toBe(expected);
  });
});
