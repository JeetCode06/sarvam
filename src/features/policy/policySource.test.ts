import { describe, expect, it } from "vitest";
import { pagesOfFiles, pagesOfPdf } from "./policySource";

const photo = (name: string) =>
  new File(["photo"], name, { type: "image/jpeg" });

describe("the page a policy line came from", () => {
  it("opens a PDF at that page", () => {
    expect(pagesOfPdf("/policy.pdf")(3)).toBe("/policy.pdf#page=3");
  });

  it("opens the visitor's own PDF at that page", () => {
    const pdf = new File(["pdf"], "mine.pdf", { type: "application/pdf" });

    expect(pagesOfFiles([pdf])(2)).toBe("blob:mine.pdf#page=2");
  });

  it("opens the photo that shows the page", () => {
    const findPage = pagesOfFiles([photo("a.jpg"), photo("b.jpg")]);

    expect(findPage(1)).toBe("blob:a.jpg");
    expect(findPage(2)).toBe("blob:b.jpg");
  });

  it("gives nothing for a page that has no photo", () => {
    expect(pagesOfFiles([photo("a.jpg")])(4)).toBeUndefined();
  });
});
