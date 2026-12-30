import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { sampleResultsPath } from "../src/lib/sample";

async function answerCurrentStep(page: import("@playwright/test").Page, value: string) {
  const groups = page.locator("fieldset.question");
  const count = await groups.count();
  for (let index = 0; index < count; index += 1) {
    await groups.nth(index).locator(`input[value="${value}"]`).check();
  }
}

test("landing page shows the main actions above the fold", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "AI-SDLC Maturity Assessor" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start assessment" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See sample results" })).toBeVisible();
});

test("assessment validation, back, refresh, and reset", async ({ page }) => {
  await page.goto("/assess");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("p.alert")).toContainText("Answer every question");

  await answerCurrentStep(page, "3");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "AI code review & testing" })).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.locator('input[name="ca-adoption"][value="3"]')).toBeChecked();

  await page.reload();
  await expect(page.locator('input[name="ca-adoption"][value="3"]')).toBeChecked();

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator('input[name="ca-adoption"][value="3"]')).not.toBeChecked();
});

test("completing 18 questions opens results, radar, and roadmap", async ({ page }) => {
  await page.goto("/assess");
  for (let step = 0; step < 6; step += 1) {
    await answerCurrentStep(page, step === 5 ? "4" : "3");
    await page.getByRole("button", { name: step === 5 ? "See results" : "Next" }).click();
  }
  await expect(page).toHaveURL(/\/results/);
  await expect(page.getByRole("heading", { name: /\/ 5/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /Maturity by area/ })).toBeVisible();
  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page.getByRole("heading", { name: "30/60/90-day roadmap" })).toBeVisible();
  await expect(page.getByText(/Estimates based on fictional assumptions/)).toBeVisible();
});

test("sample results, sharing, and a fresh session", async ({ browser, page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See sample results" }).click();
  await expect(page.getByText("Fictional sample · Northbridge Retail")).toBeVisible();
  await expect(page.getByRole("img", { name: /Maturity by area/ })).toBeVisible();

  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await page.getByLabel(/Team size/).fill("42");
  await expect(page.getByText("Team size: 42 engineers")).toBeVisible();

  const shareUrl = page.url().replace("/roadmap", "/results");
  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto(shareUrl);
  await expect(freshPage.getByText("Fictional sample · Northbridge Retail")).toBeVisible();
  await expect(freshPage.getByRole("img", { name: /Maturity by area/ })).toBeVisible();
  await fresh.close();
});

test("shared links do not overwrite an in-progress assessment", async ({ page }) => {
  await page.goto("/assess");
  await page.locator('input[name="ca-adoption"][value="5"]').check();
  await page.goto(sampleResultsPath());
  await expect(
    page.getByText("This is the fictional Northbridge Retail sample."),
  ).toBeVisible();
  await page.goto("/assess");
  await expect(page.locator('input[name="ca-adoption"][value="5"]')).toBeChecked();
});

test("how it was built is linked and shows the poster", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "How it was built" }).click();
  await expect(page.getByRole("heading", { name: "How it was built" })).toBeVisible();
  await expect(page.getByRole("img", { name: /whiteboard video/i })).toBeVisible();
});

test("results empty state", async ({ page }) => {
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "No completed assessment yet" })).toBeVisible();
});

test("keyboard can move through the first assessment step", async ({ page }) => {
  await page.goto("/assess");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toBeVisible();
});

test("accessibility scan has no serious or critical issues on key pages", async ({
  page,
}) => {
  for (const path of ["/", "/assess", "/how-it-was-built", sampleResultsPath()]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((violation) =>
      ["serious", "critical"].includes(violation.impact ?? ""),
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  }
});
