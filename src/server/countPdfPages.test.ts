import { deflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { countPdfPages } from "./countPdfPages";

const pdf = (body: string) => Buffer.from(`%PDF-1.7\n${body}\n%%EOF`, "latin1");

describe("countPdfPages", () => {
  it("counts pages but not the list that holds them", () => {
    const body =
      "<< /Type /Pages /Count 2 >> << /Type /Page >> << /Type/Page/Rotate 0 >>";
    expect(countPdfPages(pdf(body))).toBe(2);
  });

  it("looks inside compressed blocks", () => {
    const packed = deflateSync("<< /Type /Page >> << /Type /Page >>");
    const body = `<< /Type /ObjStm >>\nstream\n${packed.toString("latin1")}\nendstream`;
    expect(countPdfPages(pdf(body))).toBe(2);
  });

  it("finds nothing in a locked block", () => {
    const body = "<< /Type /ObjStm >>\nstream\nscrambled\nendstream";
    expect(countPdfPages(pdf(body))).toBe(0);
  });
});
