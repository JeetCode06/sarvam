import { vi } from "vitest";

/** jsdom draws nothing, so it leaves out scrolling. */
if (typeof Element !== "undefined") {
  Element.prototype.scrollIntoView = vi.fn();
}
