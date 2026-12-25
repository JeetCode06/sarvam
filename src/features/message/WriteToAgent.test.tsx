// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bengali } from "@/features/language/text/bengali";
import { WriteToAgent } from "./WriteToAgent";

const promises = [{ quote: "শুধু একবার", meaningInEnglish: "Only once." }];
const fetchMock = vi.fn();
const writeText = vi.fn();

const press = (name: string) =>
  act(async () => fireEvent.click(screen.getByRole("button", { name })));
const whatsapp = () =>
  screen.getByRole("link", { name: bengali.openWhatsApp }).getAttribute("href");

function show(language: "bn-IN" | "hi-IN" = "bn-IN") {
  return <WriteToAgent promises={promises} language={language} />;
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  fetchMock.mockReset();
  writeText.mockReset();
  fetchMock.mockResolvedValue(Response.json({ message: "ঠিক & সত্যি?" }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("WriteToAgent", () => {
  it("puts the edited message in the WhatsApp link", async () => {
    render(show());

    await press(bengali.write);
    expect(whatsapp()).toBe(
      `https://wa.me/?text=${encodeURIComponent("ঠিক & সত্যি?")}`,
    );

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "a&b" } });
    expect(whatsapp()).toBe("https://wa.me/?text=a%26b");
  });

  it("copies the message", async () => {
    render(show());
    await press(bengali.write);

    await press(bengali.copy);

    expect(writeText).toHaveBeenCalledWith("ঠিক & সত্যি?");
    expect(screen.getByText(bengali.copied)).toBeDefined();
  });

  it("says so when the browser blocks copying", async () => {
    writeText.mockRejectedValue(new DOMException("", "NotAllowedError"));
    render(show());
    await press(bengali.write);

    await press(bengali.copy);

    expect(screen.getByText(bengali.copyBlocked)).toBeDefined();
  });

  it("hides a message written in another language", async () => {
    const { rerender } = render(show());
    await press(bengali.write);

    rerender(show("hi-IN"));

    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("shows what went wrong", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: "Sarvam is busy" }, { status: 502 }),
    );
    render(show());

    await press(bengali.write);

    expect(screen.getByRole("alert").textContent).toBe("Sarvam is busy");
  });
});
