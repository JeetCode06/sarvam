import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { bengali } from "@/features/language/text/bengali";
import { english } from "@/features/language/text/english";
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
  await page.goto("/");
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);

  await page.getByRole("button", { name: "Record your pitch" }).click();
  await expect(page.getByText(/2[0-7] seconds left/)).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Stop and check" }).click();

  const result = page.getByRole("heading", { level: 1 });
  await expect(result).toHaveText(bengali.against(1, 4));
  await expect(result).toBeFocused();
  expect(audio()?.includes("RIFF")).toBe(true);
  expect(audio()?.includes("Content-Type: audio/wav")).toBe(true);

  await expectAccessible(page);
  await page.getByRole("combobox").selectOption("en-IN");
  await expect(result).toHaveText(english.against(1, 4));
  for (const label of Object.values(english.verdicts)) {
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
  await page.goto("/");
  await page.getByRole("button", { name: "Type it instead" }).click();
  await page.getByRole("button", { name: "Bengali" }).click();
  await page.getByRole("button", { name: "Check this pitch" }).click();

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
  await page.goto("/");
  await page.getByRole("button", { name: "Type it instead" }).click();
  await page.getByRole("button", { name: "Bengali" }).click();
  await page.getByRole("button", { name: "Check this pitch" }).click();
  await page.getByRole("button", { name: bengali.write }).click();

  await expect(page.getByRole("textbox")).toHaveValue(MESSAGE);
  await expect(
    page.getByRole("link", { name: bengali.openWhatsApp }),
  ).toHaveAttribute(
    "href",
    `https://wa.me/?text=${encodeURIComponent(MESSAGE)}`,
  );
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
});

test("checks a typed example using only the keyboard", async ({ page }) => {
  await fakeApi(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Type it instead" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Bengali" }).focus();
  await page.keyboard.press("Enter");
  await expectAccessible(page);
  await page.getByRole("button", { name: "Check this pitch" }).focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("explains what to do when the server refuses", async ({ page }) => {
  await page.route("**/api/transcribe", (route) =>
    route.fulfill({ status: 429, body: "Too many requests" }),
  );
  await page.goto("/");

  await page.getByRole("button", { name: "Record your pitch" }).click();
  await expect(page.getByText(/2[0-7] seconds left/)).toBeVisible();
  await page.getByRole("button", { name: "Stop and check" }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "That was a lot of tries" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Record your pitch" }),
  ).toBeEnabled();
});
