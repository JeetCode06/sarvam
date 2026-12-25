import { describe, expect, it, vi } from "vitest";
import { translateLines } from "./translateLines";

const echoClient = () => {
  const translate = vi.fn(({ input }: { input: string }) =>
    Promise.resolve({ translated_text: input }),
  );
  return { translate, client: { text: { translate } } as never };
};

describe("translateLines", () => {
  it("sends short lines in one request", async () => {
    const { client, translate } = echoClient();

    expect(await translateLines(client, ["One.", "Two."], "hi-IN")).toBe(
      "One. Two.",
    );
    expect(translate).toHaveBeenCalledTimes(1);
  });

  it("splits long text between lines and keeps the order", async () => {
    const { client, translate } = echoClient();
    const lines = ["a", "b", "c"].map((letter) => letter.repeat(600));

    expect(await translateLines(client, lines, "hi-IN")).toBe(lines.join(" "));
    expect(translate).toHaveBeenCalledTimes(3);
  });
});
