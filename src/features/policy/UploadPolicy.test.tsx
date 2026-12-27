// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { english } from "@/features/language/text/english";
import { MAX_POLICY_BYTES, MAX_POLICY_PAGES } from "./limits";
import { describePolicy } from "./describePolicy";
import { PolicySheet } from "./PolicySheet";
import type { PolicyTerms } from "./terms";
import { UploadPolicy } from "./UploadPolicy";
import { useOwnPolicy } from "./useOwnPolicy";

const OWN: PolicyTerms = {
  insurer: "Himgiri Jeevan",
  planName: "Wealth Shield",
  yearsToPay: { value: 7, page: 1 },
};
const PDF = new File(["pdf"], "policy.pdf", { type: "application/pdf" });
const PHOTO = new File(["photo"], "page.jpg", { type: "image/jpeg" });

const { upload, problems } = english;
const fetchMock = vi.fn();
const drawImage = vi.fn();

function Sheet() {
  const own = useOwnPolicy();
  return (
    <>
      <UploadPolicy own={own} language="en-IN" />
      {own.terms && (
        <PolicySheet
          policy={describePolicy(own.terms)}
          note={upload.compare}
          language="en-IN"
        >
          the rest
        </PolicySheet>
      )}
    </>
  );
}

const pick = (...files: File[]) =>
  act(async () =>
    fireEvent.change(screen.getByLabelText(upload.choose), {
      target: { files },
    }),
  );

const filesSent = () => fetchMock.mock.calls[0]?.[1].body.getAll("file");

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn().mockResolvedValue({ width: 4000, height: 3000 }),
  );
  vi.stubGlobal(
    "OffscreenCanvas",
    class {
      constructor(
        readonly width: number,
        readonly height: number,
      ) {}
      getContext = () => ({ drawImage });
      convertToBlob = async () => new Blob(["small"], { type: "image/jpeg" });
    },
  );
  fetchMock.mockReset();
  drawImage.mockReset();
  render(<Sheet />);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("choosing your own policy", () => {
  it("shows what was read", async () => {
    fetchMock.mockResolvedValue(Response.json({ terms: OWN }));

    await pick(PDF);

    expect(screen.getByText("Wealth Shield")).toBeDefined();
    expect(screen.getByText(/paid for 7 years/)).toBeDefined();
    expect(screen.getByText(upload.compare)).toBeDefined();
    expect(screen.queryByText(/made up/)).toBeNull();
  });

  it("makes photos smaller before sending them", async () => {
    fetchMock.mockResolvedValue(Response.json({ terms: OWN }));

    await pick(PHOTO, PHOTO);

    expect(filesSent()).toHaveLength(2);
    expect(drawImage.mock.calls[0]?.slice(3)).toEqual([1800, 1350]);
  });

  it("says that it is reading", async () => {
    fetchMock.mockReturnValue(new Promise(() => undefined));

    await pick(PDF);

    expect(screen.getByRole("status").textContent).toBe(upload.reading);
  });

  it.each([
    [
      "too many photos",
      Array.from({ length: MAX_POLICY_PAGES + 1 }, () => PHOTO),
    ],
    [
      "a file that is too large",
      [
        new File([new Uint8Array(MAX_POLICY_BYTES + 1)], "a.pdf", {
          type: "application/pdf",
        }),
      ],
    ],
  ])("does not send %s", async (_, files) => {
    await pick(...files);

    expect(screen.getByText(problems.policyTooLong)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not send a broken photo", async () => {
    vi.mocked(createImageBitmap).mockRejectedValue(new Error("broken"));

    await pick(PHOTO);

    expect(screen.getByText(problems.policyUnreadable)).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [400, problems.policyUnreadable],
    [413, problems.policyTooLong],
    [422, problems.notAPolicy],
    [500, problems.ours],
  ])("explains status %i", async (status, message) => {
    fetchMock.mockResolvedValue(Response.json({ error: "" }, { status }));

    await pick(PDF);

    expect(screen.getByText(message)).toBeDefined();
  });

  it("does nothing when the visitor cancels", async () => {
    await pick();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
