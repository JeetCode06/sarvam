import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { SarvamAIError } from "sarvamai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as check } from "@/app/api/check/route";
import { POST as writeMessage } from "@/app/api/message/route";
import { LANGUAGE_CODES } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { POST as read } from "@/app/api/read/route";
import { POST as speak } from "@/app/api/speak/route";
import { POST as translate } from "@/app/api/translate/route";
import { POST as transcribe } from "@/app/api/transcribe/route";
import {
  MAX_AUDIO_BYTES,
  MAX_TRANSCRIPT_LENGTH,
} from "@/features/pitch/limits";
import { agentAlone } from "@/features/pitch/turns";

const sarvam = vi.hoisted(() => ({
  speechToText: { transcribe: vi.fn() },
  chat: { completionsV2: vi.fn() },
  decisions: { create: vi.fn() },
  text: { translate: vi.fn() },
  textToSpeech: { convert: vi.fn() },
}));

vi.mock("./sarvam/client", () => ({ createSarvamClient: () => sarvam }));

const URL = "http://localhost/api";

function audioRequest(bytes: number, type = "audio/wav"): Request {
  const body = new FormData();
  body.set("audio", new File([new Uint8Array(bytes)], "pitch.wav", { type }));
  return new Request(URL, { method: "POST", body });
}

const textRequest = (body: string) =>
  new Request(URL, { method: "POST", body });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("POST /api/transcribe", () => {
  it("returns what Saaras heard", async () => {
    sarvam.speechToText.transcribe.mockResolvedValue({ transcript: "নমস্কার" });

    const response = await transcribe(audioRequest(10));

    expect(await response.json()).toEqual({ transcript: "নমস্কার" });
    expect(sarvam.speechToText.transcribe).toHaveBeenCalledWith(
      expect.objectContaining({
        file: expect.objectContaining({ contentType: "audio/wav" }),
      }),
    );
  });

  it.each([
    ["an empty file", audioRequest(0)],
    ["a huge file", audioRequest(MAX_AUDIO_BYTES + 1)],
    ["a file that is not audio", audioRequest(10, "text/html")],
    ["no form at all", textRequest("hello")],
  ])("refuses %s without calling Sarvam", async (_, request) => {
    expect((await transcribe(request)).status).toBe(400);
    expect(sarvam.speechToText.transcribe).not.toHaveBeenCalled();
  });

  it.each([
    [400, 400],
    [429, 429],
    [503, 503],
    [403, 502],
  ])("turns Sarvam's %i into %i", async (statusCode, expected) => {
    sarvam.speechToText.transcribe.mockRejectedValue(
      new SarvamAIError({ statusCode }),
    );

    const response = await transcribe(audioRequest(10));

    expect(response.status).toBe(expected);
    expect(await response.json()).toEqual({ error: expect.any(String) });
  });
});

describe("POST /api/check", () => {
  it("returns the checked promises", async () => {
    sarvam.chat.completionsV2.mockResolvedValue({
      choices: [{ message: { content: '{"promises":[]}' } }],
    });

    const response = await check(
      textRequest(
        JSON.stringify({
          turns: agentAlone("Hello aunty"),
          terms: SURAKSHA_TERMS,
        }),
      ),
    );

    expect(await response.json()).toEqual({ checked: [] });
  });

  it.each([
    ["blank text", { turns: agentAlone("  ") }],
    ["no text", { turns: [] }],
    [
      "very long text",
      { turns: agentAlone("a".repeat(MAX_TRANSCRIPT_LENGTH + 1)) },
    ],
  ])("refuses %s without calling Sarvam", async (_, body) => {
    const response = await check(
      textRequest(JSON.stringify({ terms: SURAKSHA_TERMS, ...body })),
    );

    expect(response.status).toBe(400);
    expect(sarvam.chat.completionsV2).not.toHaveBeenCalled();
  });

  it("refuses a body that is not JSON", async () => {
    expect((await check(textRequest("hello"))).status).toBe(400);
  });

  it("does not leak the details of an unexpected failure", async () => {
    sarvam.chat.completionsV2.mockRejectedValue(new Error("secret"));

    const response = await check(
      textRequest(
        JSON.stringify({
          turns: agentAlone("Hello aunty"),
          terms: SURAKSHA_TERMS,
        }),
      ),
    );

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret");
  });
});

describe("POST /api/speak", () => {
  const report = {
    findings: [
      {
        verdict: "contradicts",
        meaningInEnglish: "You pay only once.",
        factIds: ["years_to_pay"],
      },
    ],
    unmentionedIds: [],
  };
  const speakRequest = (body: object) =>
    textRequest(JSON.stringify({ terms: SURAKSHA_TERMS, ...body }));

  beforeEach(() => {
    sarvam.text.translate.mockResolvedValue({ translated_text: "10 বছর" });
    sarvam.textToSpeech.convert.mockResolvedValue({ audios: ["bXAz"] });
  });

  it("translates the result and reads it aloud", async () => {
    const response = await speak(
      speakRequest({ language: "bn-IN", style: "formal", report }),
    );

    const text = `${PAGE_TEXT["bn-IN"].onlyOneAgainst} 10 বছর`;
    expect(await response.json()).toEqual({ text, audio: "bXAz" });
    expect(sarvam.textToSpeech.convert).toHaveBeenCalledWith(
      expect.objectContaining({ text, language_code: "bn-IN" }),
    );
  });

  it("asks Mayura for the style the visitor picked", async () => {
    await speak(speakRequest({ language: "bn-IN", style: "formal", report }));

    expect(sarvam.text.translate).toHaveBeenCalledWith(
      expect.objectContaining({ mode: "formal" }),
    );
  });

  it("does not translate English", async () => {
    await speak(speakRequest({ language: "en-IN", style: "everyday", report }));

    expect(sarvam.text.translate).not.toHaveBeenCalled();
  });

  it("stays silent when the translation changes a number", async () => {
    sarvam.text.translate.mockResolvedValue({ translated_text: "7 বছর" });

    const response = await speak(
      speakRequest({ language: "bn-IN", style: "formal", report }),
    );

    expect(response.status).toBe(500);
    expect(sarvam.textToSpeech.convert).not.toHaveBeenCalled();
  });

  it("reports a reply with no audio", async () => {
    sarvam.textToSpeech.convert.mockResolvedValue({ audios: [] });

    const response = await speak(
      speakRequest({ language: "bn-IN", style: "formal", report }),
    );

    expect(response.status).toBe(500);
  });

  it.each([
    ["an unknown language", { language: "fr-FR", style: "formal", report }],
    ["no report", { language: "hi-IN", style: "formal" }],
    ["an unknown style", { language: "hi-IN", style: "rude", report }],
    [
      "a very long promise",
      {
        language: "hi-IN",
        style: "formal",
        report: {
          ...report,
          findings: [
            { ...report.findings[0], meaningInEnglish: "a".repeat(501) },
          ],
        },
      },
    ],
  ])("refuses %s without calling Sarvam", async (_, body) => {
    expect((await speak(speakRequest(body))).status).toBe(400);
    expect(sarvam.text.translate).not.toHaveBeenCalled();
  });
});

describe("POST /api/read", () => {
  const ask = (body: object) => read(textRequest(JSON.stringify(body)));

  beforeEach(() => {
    sarvam.textToSpeech.convert.mockResolvedValue({ audios: ["bXAz"] });
  });

  it("reads the questions in the stored words, without translating", async () => {
    const response = await ask({ language: "bn-IN", questions: "health" });

    const { text } = await response.json();
    for (const question of PAGE_TEXT["bn-IN"].ask.questions.health) {
      expect(text).toContain(question);
    }
    expect(sarvam.text.translate).not.toHaveBeenCalled();
  });

  it("reads a public plan as questions and answers", async () => {
    const response = await ask({ language: "en-IN", plan: "jeevan_labh" });

    const { text } = await response.json();
    expect(text).toMatch(
      /^LIC Jeevan Labh\. Is this a bank deposit, or is it insurance\? This is insurance, not a bank deposit\./,
    );
  });

  it("starts a policy with what it is and what it costs", async () => {
    const response = await ask({ language: "en-IN", terms: SURAKSHA_TERMS });

    const { text } = await response.json();
    expect(text).toMatch(
      /^This is insurance, not a bank deposit\. In total, you will pay ₹10,00,000 over 10 years\./,
    );
  });

  it.each(LANGUAGE_CODES)(
    "fits each of them in one request in %s",
    async (language) => {
      for (const content of [
        { questions: "life" },
        { terms: SURAKSHA_TERMS },
        { plan: "sanchay_plus" },
      ]) {
        const { text } = await (await ask({ language, ...content })).json();
        expect(text.length).toBeLessThan(2500);
      }
    },
  );

  it.each([
    ["nothing to read", { language: "hi-IN" }],
    ["an unknown kind", { language: "hi-IN", questions: "car" }],
    ["an unknown language", { language: "fr-FR", questions: "life" }],
    ["an unknown plan", { language: "hi-IN", plan: "toString" }],
  ])("refuses %s", async (_, body) => {
    expect((await ask(body)).status).toBe(400);
    expect(sarvam.textToSpeech.convert).not.toHaveBeenCalled();
  });
});

describe("POST /api/message", () => {
  const GOOD = "1. একবার ₹1,00,000";
  const promises = [
    { quote: "একবার ₹1,00,000", meaningInEnglish: "You pay ₹1,00,000 once." },
  ];
  const ask = (body: object = { language: "bn-IN", promises }) =>
    writeMessage(textRequest(JSON.stringify(body)));
  const reply = (content: string | null) => ({
    choices: [{ message: { content } }],
  });

  it("puts the list between the fixed opening and closing lines", async () => {
    sarvam.chat.completionsV2.mockResolvedValue(reply(`নমস্কার!\n${GOOD}`));

    const { message } = (await (await ask()).json()) as { message: string };
    const { messageOpening, messageRequest, messageClosing } =
      PAGE_TEXT["bn-IN"];
    expect(message.split("\n\n")).toEqual([
      messageOpening,
      GOOD,
      `${messageRequest} ${messageClosing}`,
    ]);
  });

  it("asks again when the first list has a wrong amount", async () => {
    sarvam.chat.completionsV2
      .mockResolvedValueOnce(reply("1. ₹10,000"))
      .mockResolvedValueOnce(reply(GOOD));

    expect(await (await ask()).text()).toContain(GOOD);
  });

  it("gives up after three bad lists", async () => {
    sarvam.chat.completionsV2.mockResolvedValue(reply(null));

    expect((await ask()).status).toBe(500);
    expect(sarvam.chat.completionsV2).toHaveBeenCalledTimes(3);
  });

  it("refuses an empty list without calling Sarvam", async () => {
    const response = await ask({ language: "bn-IN", promises: [] });

    expect(response.status).toBe(400);
    expect(sarvam.chat.completionsV2).not.toHaveBeenCalled();
  });
});

describe("POST /api/translate", () => {
  const ask = (body: object) => translate(textRequest(JSON.stringify(body)));

  it("translates each line by itself and keeps the order", async () => {
    sarvam.text.translate.mockImplementation(({ input }: { input: string }) =>
      Promise.resolve({ translated_text: `<${input}>` }),
    );

    const response = await ask({ language: "ta-IN", lines: ["a", "b"] });

    expect(await response.json()).toEqual({ lines: ["<a>", "<b>"] });
  });

  it("fails if one line comes back with a changed number", async () => {
    sarvam.text.translate.mockResolvedValue({ translated_text: "7" });

    const response = await ask({ language: "ta-IN", lines: ["10 years"] });

    expect(response.status).toBe(500);
  });

  it.each([
    ["English", { language: "en-IN", lines: ["a"] }],
    ["too many lines", { language: "ta-IN", lines: Array(41).fill("a") }],
  ])("refuses %s without calling Sarvam", async (_, body) => {
    expect((await ask(body)).status).toBe(400);
    expect(sarvam.text.translate).not.toHaveBeenCalled();
  });
});
