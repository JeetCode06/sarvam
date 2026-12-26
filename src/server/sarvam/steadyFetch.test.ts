import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { steadyFetch } from "./steadyFetch";

vi.mock("node:timers/promises", () => ({
  setTimeout: () => Promise.resolve(),
}));

const URL = "https://api.sarvam.ai/x";
const dropped = new TypeError("fetch failed");
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("steadyFetch", () => {
  it("tries again after a dropped connection", async () => {
    const answer = new Response("ok");
    fetchMock.mockRejectedValueOnce(dropped).mockResolvedValueOnce(answer);

    expect(await steadyFetch(URL, { method: "POST", body: "a" })).toBe(answer);
    expect(fetchMock).toHaveBeenLastCalledWith(URL, {
      method: "POST",
      body: "a",
    });
  });

  it("gives up after three tries", async () => {
    fetchMock.mockRejectedValue(dropped);

    await expect(steadyFetch(URL)).rejects.toBe(dropped);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("leaves error answers to the caller", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 503 }));

    expect((await steadyFetch(URL)).status).toBe(503);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["a timeout", new DOMException("Too slow", "AbortError"), "a"],
    ["a stream, which cannot be sent twice", dropped, new ReadableStream()],
  ])("does not repeat %s", async (_, error, body) => {
    fetchMock.mockRejectedValue(error);

    await expect(steadyFetch(URL, { method: "POST", body })).rejects.toBe(
      error,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
