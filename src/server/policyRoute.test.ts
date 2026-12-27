import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/policy/route";
import { MAX_POLICY_BYTES, MAX_POLICY_PAGES } from "@/features/policy/limits";

const docAi = vi.hoisted(() => ({
  extract: vi.fn(),
  getStatus: vi.fn(),
  getResults: vi.fn(),
}));

vi.mock("./sarvam/client", () => ({ createSarvamClient: () => ({ docAi }) }));
vi.mock("node:timers/promises", () => ({ setTimeout: () => undefined }));

const SAMPLE = readFileSync("public/sample-policy.pdf");
const samplePdf = () => new File([SAMPLE], "my name.pdf", { type: PDF });
const PDF = "application/pdf";
const photo = (bytes = 10) =>
  new File([new Uint8Array(bytes)], "IMG_1.jpg", { type: "image/jpeg" });

const EMPTY = {
  insurer: null,
  plan_name: null,
  plan_type: null,
  returns: null,
  premium: null,
  later_premium: null,
  premium_frequency: null,
  years_to_pay: null,
  life_cover: null,
  lock_in_years: null,
  sum_insured: null,
  initial_waiting_days: null,
  pre_existing_waiting_months: null,
  specific_waiting_months: null,
  co_payment_every_claim: null,
  co_payment_some_claims: null,
  room_rent_per_day: null,
  room_rent_percent: null,
  deductible: null,
};

const from = (page_num: number, filename = "1.pdf") => ({
  confidence: 0.98,
  sources: [{ page_num, filename }],
});

function send(...files: File[]): Promise<Response> {
  const body = new FormData();
  files.forEach((file) => body.append("file", file));
  return POST(new Request("http://localhost", { method: "POST", body }));
}

function finishWith(result: object, annotations: object): void {
  docAi.getResults.mockResolvedValue({
    result: { ...EMPTY, ...result },
    annotations,
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  docAi.extract.mockResolvedValue({ job_id: "job" });
  docAi.getStatus.mockResolvedValue({ status: "completed" });
});

describe("POST /api/policy", () => {
  it("returns the terms with their pages, and hides the file name", async () => {
    docAi.getStatus.mockResolvedValueOnce({ status: "running" });
    finishWith(
      { insurer: "Himgiri Jeevan", years_to_pay: 7, lock_in_years: 5 },
      { years_to_pay: from(1), lock_in_years: from(2) },
    );

    const response = await send(samplePdf());

    expect(await response.json()).toEqual({
      terms: {
        insurer: "Himgiri Jeevan",
        planName: "",
        yearsToPay: { value: 7, page: 1 },
        yearsLockedIn: { value: 5, page: 2 },
      },
    });
    expect(docAi.getStatus).toHaveBeenCalledTimes(2);
    expect(docAi.extract).toHaveBeenCalledWith(
      expect.objectContaining({
        file: [expect.objectContaining({ filename: "1.pdf" })],
      }),
    );
  });

  it("numbers photos in the order they were sent", async () => {
    finishWith({ life_cover: 600_000 }, { life_cover: from(1, "2.jpeg") });

    const { terms } = await (await send(photo(), photo())).json();

    expect(terms.lifeCover).toEqual({ value: 600_000, page: 2 });
  });

  it("drops a value that has no place in the document", async () => {
    finishWith(
      { premium: 60_000, years_to_pay: 7 },
      { premium: from(1), years_to_pay: { confidence: 0.4, sources: [] } },
    );

    const { terms } = await (await send(samplePdf())).json();

    expect(terms.yearsToPay).toBeUndefined();
    expect(terms.premium).toEqual({ value: 60_000, page: 1 });
  });

  it("drops a value that makes no sense, and keeps the rest", async () => {
    finishWith(
      { premium: 60_000, years_to_pay: -1, plan_type: "something else" },
      { premium: from(1), years_to_pay: from(1), plan_type: from(1) },
    );

    const { terms } = await (await send(samplePdf())).json();

    expect(Object.keys(terms).toSorted()).toEqual([
      "insurer",
      "planName",
      "premium",
    ]);
  });

  it("uses a sheet with blank amounts for what it does say", async () => {
    finishWith({ plan_type: "market_linked" }, { plan_type: from(1) });

    const { terms } = await (await send(samplePdf())).json();

    expect(terms.planType).toEqual({ value: "market_linked", page: 1 });
  });

  it.each([
    [14_760, { value: 14_760, page: 1 }],
    [14_231, undefined],
  ])("reads %i as the premium of later years", async (later, expected) => {
    finishWith(
      { premium: 14_231, later_premium: later },
      { premium: from(1), later_premium: from(1) },
    );

    const { terms } = await (await send(samplePdf())).json();

    expect(terms.laterPremium).toEqual(expected);
  });

  it("reads a health policy", async () => {
    finishWith(
      { plan_type: "health", sum_insured: 500_000, co_payment_every_claim: 20 },
      {
        plan_type: from(1),
        sum_insured: from(1),
        co_payment_every_claim: from(2),
      },
    );

    const { terms } = await (await send(samplePdf())).json();

    expect(terms).toMatchObject({
      planType: { value: "health", page: 1 },
      sumInsured: { value: 500_000, page: 1 },
      shareOfEveryClaim: { value: 20, page: 2 },
    });
  });

  it("refuses other kinds of insurance, such as a car policy", async () => {
    finishWith(
      { plan_type: "other", premium: 9000 },
      { plan_type: from(1), premium: from(1) },
    );

    expect((await send(samplePdf())).status).toBe(422);
  });

  it("says so when the file is not a policy", async () => {
    finishWith({}, {});

    expect((await send(samplePdf())).status).toBe(422);
  });

  it.each([
    ["nothing", []],
    [
      "a Word file",
      [new File(["x"], "a.docx", { type: "application/msword" })],
    ],
    ["two PDFs", [samplePdf(), samplePdf()]],
    ["a PDF that is not one", [new File(["x"], "a.pdf", { type: PDF })]],
  ])("refuses %s before paying", async (_, files) => {
    expect((await send(...files)).status).toBe(400);
    expect(docAi.extract).not.toHaveBeenCalled();
  });

  it.each([
    [
      "too many photos",
      Array.from({ length: MAX_POLICY_PAGES + 1 }, () => photo()),
    ],
    ["a huge file", [photo(MAX_POLICY_BYTES + 1)]],
    [
      "a long PDF",
      [
        new File(["/Type /Page ".repeat(MAX_POLICY_PAGES + 1)], "a.pdf", {
          type: PDF,
        }),
      ],
    ],
  ])("refuses %s before paying", async (_, files) => {
    expect((await send(...files)).status).toBe(413);
    expect(docAi.extract).not.toHaveBeenCalled();
  });

  it.each([
    ["DOCUMENT_UNREADABLE", 400],
    ["PROCESSING_FAILED", 500],
  ])("turns the failure %s into %i", async (code, status) => {
    docAi.getStatus.mockResolvedValue({ status: "failed", error: { code } });

    expect((await send(samplePdf())).status).toBe(status);
  });

  it("gives up when the job never finishes", async () => {
    docAi.getStatus.mockResolvedValue({ status: "running" });

    expect((await send(samplePdf())).status).toBe(500);
  });
});
