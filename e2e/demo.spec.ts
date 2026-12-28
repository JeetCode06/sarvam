import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { bengali } from "@/features/language/text/bengali";
import { LANGUAGE_CODES, toWebTag } from "@/features/language/languages";
import { english } from "@/features/language/text/english";
import { odia } from "@/features/language/text/odia";
import { tamil } from "@/features/language/text/tamil";
import { SURAKSHA_TERMS } from "@fixtures/surakshaPlus";
import { CHECKED, MESSAGE, SPOKEN_TEXT, TRANSCRIPT } from "./checkedPitch";

/** Our own API is faked, so these tests cost nothing to run. */
async function fakeApi(page: Page): Promise<{ audio: () => Buffer | null }> {
  let audio: Buffer | null = null;
  await page.route("**/api/transcribe", (route) => {
    audio = route.request().postDataBuffer();
    return route.fulfill({ json: { transcript: TRANSCRIPT } });
  });
  await page.route("**/api/check", (route) =>
    route.fulfill({ json: { checked: CHECKED } }),
  );
  await page.route("**/api/speak", (route) =>
    route.fulfill({ json: { text: SPOKEN_TEXT, audio: "" } }),
  );
  await page.route("**/api/message", (route) =>
    route.fulfill({ json: { message: MESSAGE } }),
  );
  return { audio: () => audio };
}

/** Picks Bengali, fills in its example pitch and sends it. */
async function checkBengaliExample(page: Page): Promise<void> {
  const { start } = bengali;
  await page.getByRole("combobox").selectOption("bn-IN");
  await page.getByRole("button", { name: start.typeInstead }).click();
  await page.getByRole("button", { name: start.fillExample }).click();
  await page.getByRole("button", { name: start.check, exact: true }).click();
}

async function expectAccessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
}

async function expectNoSidewaysScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.body.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test("records a pitch, sends it as WAV and shows every verdict", async ({
  page,
}) => {
  const { audio } = await fakeApi(page);
  await page.goto("/#demo");
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByRole("button", { name: english.start.record }).click();
  await expect(page.getByText(/2[0-7] seconds left/)).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Stop and check" }).click();

  const result = page.getByRole("heading", { level: 1 });
  await expect(result).toHaveText(english.against(1, 4));
  await expect(result).toBeFocused();
  expect(audio()?.includes("RIFF")).toBe(true);
  expect(audio()?.includes("Content-Type: audio/wav")).toBe(true);

  await expectAccessible(page);
  await page.getByRole("combobox").selectOption("bn-IN");
  await expect(result).toHaveText(bengali.against(1, 4));
  for (const label of Object.values(bengali.verdicts)) {
    await expect(
      page.getByRole("heading", { level: 3, name: label }),
    ).toBeVisible();
  }
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("reads the result aloud in the language of the pitch", async ({
  page,
}) => {
  await fakeApi(page);
  await page.goto("/#demo");
  await checkBengaliExample(page);

  await expect(page.getByRole("combobox")).toHaveValue("bn-IN");
  await page.getByRole("button", { name: bengali.listen }).click();
  await expect(page.getByLabel(bengali.voice)).toBeVisible();
  await page.getByText(bengali.readAlong).click();
  await expect(page.getByText(SPOKEN_TEXT)).toBeVisible();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("writes a message and opens it in WhatsApp", async ({ page }) => {
  await fakeApi(page);
  await page.goto("/#demo");
  await checkBengaliExample(page);
  await page.getByRole("button", { name: bengali.write }).click();

  await expect(page.getByLabel(bengali.editDraft)).toHaveValue(MESSAGE);
  await expect(
    page.getByRole("link", { name: bengali.openWhatsApp }),
  ).toHaveAttribute(
    "href",
    `https://wa.me/?text=${encodeURIComponent(MESSAGE)}`,
  );
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("counts the days left and fills in a letter", async ({ page }) => {
  await page.clock.setFixedTime("2026-12-26T06:00:00Z");
  await fakeApi(page);
  await page.goto("/#demo");
  await checkBengaliExample(page);
  const { exit } = bengali;

  await page.getByLabel(exit.received).fill("2026-12-20");

  await expect(page.getByText(/আর 23 দিন বাকি/)).toBeVisible();
  await expect(page.getByLabel(exit.edit)).toHaveValue(
    /Premiums must be paid every year for 10 years/,
  );
  await page.getByText(exit.readIt).click();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByLabel(exit.received).fill("2026-11-26");
  await expect(page.getByText(exit.over)).toBeVisible();
  await expect(page.getByLabel(exit.edit)).toBeHidden();
});

test("checks a typed example using only the keyboard", async ({ page }) => {
  await fakeApi(page);
  await page.goto("/#demo");

  await page.getByRole("button", { name: english.start.typeInstead }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: english.start.fillExample }).focus();
  await page.keyboard.press("Enter");
  await expectAccessible(page);
  await page
    .getByRole("button", { name: english.start.check, exact: true })
    .focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("explains what to do when the server refuses", async ({ page }) => {
  await page.route("**/api/transcribe", (route) =>
    route.fulfill({ status: 429, body: "Too many requests" }),
  );
  await page.goto("/#demo");

  await page.getByRole("button", { name: english.start.record }).click();
  await expect(page.getByText(/2[0-7] seconds left/)).toBeVisible();
  await page.getByRole("button", { name: "Stop and check" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "That was a lot of tries" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: english.start.record }),
  ).toBeEnabled();
});

test("checks the call in the demo", async ({ page }) => {
  const question = "এতে risk নেই তো?";
  await fakeApi(page);
  await page.route("**/api/call", (route) =>
    route.fulfill({
      json: {
        turns: [
          { isAgent: false, text: question },
          { isAgent: true, text: TRANSCRIPT },
        ],
      },
    }),
  );
  await page.route("**/demo-call.mp3", (route) =>
    route.fulfill({ path: "e2e/tone.wav" }),
  );
  await page.goto("/#demo");

  await page.getByRole("button", { name: english.demo.check }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    english.against(1, 4),
  );
  await expect(page.getByText(question).last()).toBeVisible();
  await page.getByText(english.readTranscript).click();
  await expect(page.getByRole("term")).toHaveText([
    english.call.customer,
    english.call.agent,
  ]);
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("still checks the demo call when Sarvam is busy", async ({ page }) => {
  await fakeApi(page);
  await page.route("**/api/call", (route) => route.fulfill({ status: 503 }));
  await page.goto("/#demo");

  await page.getByRole("button", { name: english.demo.check }).click();

  await expect(page.getByText(english.savedCall)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    english.against(1, 4),
  );
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("opens the policy at the page behind a line", async ({ page }) => {
  await page.goto("/#demo");
  const pageTwo = page.getByRole("link", { name: english.page(2) }).first();
  await expect(pageTwo).toHaveAttribute("target", "_blank");
  await expect(pageTwo).toHaveAttribute("href", "/suraksha-plus.pdf#page=2");
});

test("uses the visitor's own policy", async ({ page }) => {
  await fakeApi(page);
  await page.route("**/api/policy", (route) =>
    route.fulfill({
      json: {
        terms: {
          insurer: "Himgiri Jeevan",
          planName: "Himgiri Wealth Shield",
          premium: { value: 60_000, page: 1 },
          frequency: { value: "yearly", page: 1 },
          yearsToPay: { value: 7, page: 1 },
        },
      },
    }),
  );
  await page.route("**/api/call", (route) =>
    route.fulfill({ json: { turns: [{ isAgent: true, text: TRANSCRIPT }] } }),
  );
  await page.goto("/");
  await expectAccessible(page);
  await page.getByRole("link", { name: english.choices.own.open }).click();
  await expectAccessible(page);

  await page
    .getByLabel(english.upload.choose)
    .setInputFiles("public/sample-policy.pdf");

  const result = page.getByRole("heading", { level: 1 });
  await expect(result).toHaveText(english.glance.life);
  await expect(page.getByText(/₹4,20,000 over 7 years/)).toBeVisible();
  await expect(page.getByText("Himgiri Wealth Shield")).toBeVisible();
  await expect(page.getByText("Yearly premium: ₹60,000.")).toBeVisible();
  await expect(page.getByText(english.upload.compare)).toBeVisible();
  await expect(
    page.getByRole("link", { name: english.page(1) }).first(),
  ).toHaveAttribute("href", /^blob:.*#page=1$/);
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByText(english.call.title).click();
  await page.getByLabel(english.call.choose).setInputFiles("e2e/tone.wav");
  await expect(result).toHaveText(bengali.against(1, 4));
  await page.getByRole("link", { name: bengali.modes.demo }).click();
  await expect(result).toHaveText(english.demo.title);
  await page.goBack();
  await expect(result).toHaveText(bengali.against(1, 4));
});

test("shows the questions to ask, and what to tap afterwards", async ({
  page,
}) => {
  const [, payOnceLine = "missing"] = english.told.lines.life;
  await fakeApi(page);
  await page.route("**/api/policy", (route) =>
    route.fulfill({ json: { terms: SURAKSHA_TERMS } }),
  );
  await page.goto("/");
  await page.getByRole("link", { name: english.choices.ask.open }).click();
  await expect(page.getByText(english.ask.paper.life)).toBeVisible();
  await expectAccessible(page);
  await page
    .getByRole("main")
    .getByRole("link", { name: english.choices.own.open })
    .click();

  await page
    .getByLabel(english.upload.choose)
    .setInputFiles("public/sample-policy.pdf");
  const payOnce = page.getByRole("button", {
    name: payOnceLine,
  });
  await payOnce.click();
  await expect(payOnce).toHaveAttribute("aria-pressed", "true");
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: english.start.check }).click();

  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("switches the demo to health insurance in every language", async ({
  page,
}) => {
  const { kinds } = english.demo;
  await page.goto("/#demo");
  await page.getByRole("button", { name: kinds.health }).click();
  await expect(page.getByText("Nirog Chhaya")).toBeVisible();
  await expect(
    page.getByRole("link", { name: english.demo.readPolicy }),
  ).toHaveAttribute("href", "/nirog-chhaya.pdf");
  for (const code of LANGUAGE_CODES) {
    await page.getByRole("combobox").selectOption(code);
    await expectAccessible(page);
    await expectNoSidewaysScroll(page);
  }
});

test("answers the questions for a plan that is on sale, in every language", async ({
  page,
}) => {
  await page.goto("/#ask");
  await page.getByLabel(english.plans.which).selectOption("LIC Jeevan Labh");
  await expect(
    page.getByRole("heading", { name: "LIC Jeevan Labh" }),
  ).toBeVisible();
  await expect(page.getByText(/only 30% of your premiums/)).toBeVisible();

  const language = page.getByRole("banner").getByRole("combobox");
  for (const code of LANGUAGE_CODES) {
    await language.selectOption(code);
    await expect(page.getByText("UIN 512N304V03")).toBeVisible();
    await expectAccessible(page);
    await expectNoSidewaysScroll(page);
  }
});

test("brings a problem into view and keeps the taps", async ({ page }) => {
  const [, payOnceLine = "missing"] = english.told.lines.life;
  await page.route("**/api/policy", (route) =>
    route.fulfill({ json: { terms: SURAKSHA_TERMS } }),
  );
  await page.route("**/api/check", (route) => route.fulfill({ status: 429 }));
  await page.goto("/#own");
  await page
    .getByLabel(english.upload.choose)
    .setInputFiles("public/sample-policy.pdf");
  const payOnce = page.getByRole("button", { name: payOnceLine });
  await payOnce.click();
  await page.getByRole("button", { name: english.start.check }).click();

  await expect(page.getByText(english.problems.tooManyTries)).toBeInViewport();
  await expect(payOnce).toHaveAttribute("aria-pressed", "true");
});

for (const address of ["/", "/#ask", "/#own", "/#demo"]) {
  test(`fits every language on ${address}`, async ({ page }) => {
    await page.goto(address);
    const language = page.getByRole("banner").getByRole("combobox");

    for (const code of LANGUAGE_CODES) {
      await language.selectOption(code);
      await expect(
        page.locator(`[lang="${toWebTag(code)}"]`).first(),
      ).toBeVisible();
      await expectAccessible(page);
      await expectNoSidewaysScroll(page);
    }
  });
}

for (const { locale, text } of [
  { locale: "ta-IN", text: tamil },
  { locale: "or-IN", text: odia },
]) {
  test.describe(`on a phone set to ${locale}`, () => {
    test.use({ locale });

    test("opens in that language", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByText(text.start.purpose)).toBeVisible();
    });
  });
}
