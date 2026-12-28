import { vi } from "vitest";

/** jsdom draws nothing, so it leaves out scrolling. */
if (typeof Element !== "undefined") {
  Element.prototype.scrollIntoView = vi.fn();
}

/** jsdom cannot open a file, so its address is only a name here. */
URL.createObjectURL = (file) =>
  `blob:${file instanceof File ? file.name : "file"}`;
