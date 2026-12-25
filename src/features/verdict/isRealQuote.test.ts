import { describe, expect, it } from "vitest";
import { isRealQuote } from "./isRealQuote";

const TRANSCRIPT =
  "কাকিমা, আপনি শুধু একবার-ই টাকা দেবেন, এক লাখ। Return একদম guaranteed, বছরে বারো percent!";

describe("isRealQuote", () => {
  it("accepts words copied from the transcript", () => {
    expect(isRealQuote("Return একদম guaranteed", TRANSCRIPT)).toBe(true);
  });

  it("ignores punctuation and capital letters", () => {
    expect(isRealQuote("RETURN একদম, Guaranteed!", TRANSCRIPT)).toBe(true);
  });

  it("keeps Bengali vowel signs, so different words stay different", () => {
    expect(isRealQuote("টেকো", "টাকা")).toBe(false);
  });

  it("allows one small difference in a long quote", () => {
    expect(isRealQuote("আপনি শুধু একবার ই টাকা দিবেন", TRANSCRIPT)).toBe(true);
  });

  it("rejects a promise the agent never made", () => {
    expect(isRealQuote("free health check-up every year", TRANSCRIPT)).toBe(
      false,
    );
  });

  it.each(["", "   ", "…"])("rejects an empty quote: %j", (quote) => {
    expect(isRealQuote(quote, TRANSCRIPT)).toBe(false);
  });
});
