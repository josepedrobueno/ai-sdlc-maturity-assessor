import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { sampleResultsPath } from "../src/lib/sample";

const SAMPLE_SCORES = {
  overall: "2.4 / 5",
  level: "Emerging",
  areas: [
    ["AI coding assistants", "3.7 / 5 · Scaled"],
    ["AI code review & testing", "2.7 / 5 · Defined"],
    ["Agentic workflows", "1.7 / 5 · Emerging"],
    ["Governance & security", "1.7 / 5 · Emerging"],
    ["Metrics", "2.3 / 5 · Emerging"],
    ["Enablement & training", "2.7 / 5 · Defined"],
  ],
};

async function answerCurrentStep(page: Page, value: string) {
  const groups = page.locator("fieldset.question");
  const count = await groups.count();
  for (let index = 0; index < count; index += 1) {
    await groups.nth(index).locator(`input[value="${value}"]`).check();
  }
}

async function completeAssessment(page: Page, lastStepValue = "4") {
  await page.goto("/assess");
  for (let step = 0; step < 6; step += 1) {
    await expect(page.getByText(`Step ${step + 1} of 6`)).toBeVisible();
    await answerCurrentStep(page, step === 5 ? lastStepValue : "3");
    await page.getByRole("button", { name: step === 5 ? "See results" : "Next" }).click();
  }
}

async function expectScores(
  page: Page,
  overall: string,
  areas: string[][],
) {
  await expect(page.getByRole("heading", { name: overall })).toBeVisible();
  for (const [name, score] of areas) {
    const card = page.locator("article.card").filter({ hasText: name });
    await expect(card.getByRole("heading", { name })).toBeVisible();
    await expect(card.getByText(score)).toBeVisible();
  }
}

async function saveShot(page: Page, name: string) {
  await mkdir("/opt/cursor/artifacts", { recursive: true });
  await mkdir("docs/screenshots", { recursive: true });
  await page.screenshot({ path: `/opt/cursor/artifacts/${name}.png`, fullPage: true });
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
}

async function visibleFocus(page: Page) {
  const focused = page.locator(":focus");
  await expect(focused).toBeVisible();
  const outline = await focused.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    };
  });
  expect(outline.outlineStyle).not.toBe("none");
  expect(Number.parseFloat(outline.outlineWidth)).toBeGreaterThan(0);
}

async function expectTapTargets(page: Page) {
  const failures = await page.evaluate(() => {
    const nodes = [
      ...document.querySelectorAll<HTMLElement>(
        "a, button, summary, label.scale-option, input:not([type=radio]), textarea, select",
      ),
    ];
    return nodes.flatMap((node) => {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden") {
        return [];
      }
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        return [];
      }
      if (rect.width + 0.5 < 44 || rect.height + 0.5 < 44) {
        return [
          `${node.tagName.toLowerCase()} "${(node.textContent ?? "").trim().slice(0, 40)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`,
        ];
      }
      return [];
    });
  });
  expect(failures, failures.join("\n")).toEqual([]);
}

test("every route exposes absolute Open Graph and Twitter preview tags", async ({
  page,
  request,
}) => {
  const routes = ["/", "/assess", "/results", "/roadmap", "/how-it-was-built", "/enterprise"];
  for (const route of routes) {
    await page.goto(route);
    const expectedUrl =
      route === "/"
        ? "https://ai-sdlc-maturity-assessor.vercel.app"
        : `https://ai-sdlc-maturity-assessor.vercel.app${route}`;
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /.+/);
    const ogDescription = await page.locator('meta[property="og:description"]').getAttribute("content");
    const twitterDescription = await page.locator('meta[name="twitter:description"]').getAttribute("content");
    expect(ogDescription ?? "").not.toHaveLength(0);
    if (route === "/") {
      expect(ogDescription?.length ?? 0).toBeGreaterThanOrEqual(100);
      expect(twitterDescription?.length ?? 0).toBeGreaterThanOrEqual(100);
    }
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://ai-sdlc-maturity-assessor.vercel.app/og.png",
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", expectedUrl);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      "https://ai-sdlc-maturity-assessor.vercel.app/og.png",
    );
  }

  const image = await request.get("/og.png");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"] ?? "").toContain("image/png");
  const png = await image.body();
  expect(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(627);
});

test("landing page shows the main actions above the fold", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "AI-SDLC Maturity Assessor" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start assessment" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See sample results" })).toBeVisible();
});

test("assessment options are specific to each question", async ({ page }) => {
  await page.goto("/assess");
  await expect(
    page.getByText("Used ad hoc for autocomplete or snippets"),
  ).toBeVisible();
  await expect(page.getByText("Isolated experiments")).toHaveCount(0);
  await expect(page.getByText("Not used in daily coding")).toBeVisible();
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
  await completeAssessment(page);
  await expect(page).toHaveURL(/\/results$/);
  await expect(page.getByText("Your assessment")).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit answers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit a copy" })).toHaveCount(0);
  await expectScores(page, "3.2 / 5", [
    ["AI coding assistants", "3.0 / 5 · Defined"],
    ["AI code review & testing", "3.0 / 5 · Defined"],
    ["Agentic workflows", "3.0 / 5 · Defined"],
    ["Governance & security", "3.0 / 5 · Defined"],
    ["Metrics", "3.0 / 5 · Defined"],
    ["Enablement & training", "4.0 / 5 · Scaled"],
  ]);
  await expect(page.getByText("Defined").first()).toBeVisible();
  await expect(page.getByRole("img", { name: /Maturity by area/ })).toBeVisible();
  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page.getByRole("heading", { name: "30/60/90-day roadmap" })).toBeVisible();
  await expect(page.getByText(/Estimates based on fictional assumptions/)).toBeVisible();
});

test("editing an answer updates scores and the radar chart, and Start over clears", async ({
  page,
}, testInfo) => {
  await completeAssessment(page);
  await expect(page.getByRole("heading", { name: "3.2 / 5" })).toBeVisible();
  const before = await page.locator("#radar-desc").textContent();

  await page.getByRole("link", { name: "Edit answers" }).click();
  await expect(page.getByText("Step 1 of 6")).toBeVisible();
  await page.locator('input[name="ca-adoption"][value="5"]').check();
  for (let step = 0; step < 6; step += 1) {
    await expect(page.getByText(`Step ${step + 1} of 6`)).toBeVisible();
    await page.getByRole("button", { name: step === 5 ? "See results" : "Next" }).click();
  }

  await expect(page.getByRole("heading", { name: "3.3 / 5" })).toBeVisible();
  await expect(
    page.locator("article.card").filter({ hasText: "AI coding assistants" }).getByText("3.7 / 5 · Scaled"),
  ).toBeVisible();
  const after = await page.locator("#radar-desc").textContent();
  expect(after).not.toEqual(before);
  expect(after).toContain("AI coding assistants: 3.7");
  await saveShot(page, `${testInfo.project.name}_results_after_edit`);

  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("heading", { name: "AI-SDLC Maturity Assessor" })).toBeVisible();
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "No completed assessment yet" })).toBeVisible();
  await saveShot(page, `${testInfo.project.name}_results_after_start_over`);
});

test("sample results, sharing, and a fresh session", async ({ browser, page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See sample results" }).click();
  await expect(page.getByText("Fictional sample · Northbridge Retail")).toBeVisible();
  await expectScores(page, SAMPLE_SCORES.overall, SAMPLE_SCORES.areas);
  await expect(page.getByRole("img", { name: /Maturity by area/ })).toBeVisible();

  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await page.getByLabel(/Team size/).fill("42");
  await expect(page.getByText("Team size: 42 engineers")).toBeVisible();
  const roiText = await page.locator("section[aria-labelledby='roi-heading']").innerText();
  const roadmapAction = await page.locator("article.card h3").first().textContent();

  await page.getByRole("link", { name: "Back to results" }).click();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy results link" }).click();
  await expect(page.getByRole("status")).toHaveText("Link copied.");
  const shareUrl = await page.evaluate(() => navigator.clipboard.readText());
  expect(shareUrl).toContain("/results#v=1");
  expect(shareUrl).toContain("t=42");

  const fresh = await browser.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto(shareUrl);
  await expect(freshPage.getByText("Fictional sample · Northbridge Retail")).toBeVisible();
  await expectScores(freshPage, SAMPLE_SCORES.overall, SAMPLE_SCORES.areas);
  await expect(freshPage.getByRole("img", { name: /Maturity by area/ })).toBeVisible();
  await freshPage.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(freshPage.getByText("Team size: 42 engineers")).toBeVisible();
  await expect(freshPage.locator("article.card h3").first()).toHaveText(roadmapAction ?? "");
  const freshRoi = await freshPage.locator("section[aria-labelledby='roi-heading']").innerText();
  expect(freshRoi).toContain("Team size: 42 engineers");
  expect(roiText).toContain("Team size: 42 engineers");
  await fresh.close();
});

test("copy confirmation and manual-copy fallback", async ({ page, context }, testInfo) => {
  await page.goto(sampleResultsPath());
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy results link" }).click();
  await expect(page.getByRole("status")).toHaveText("Link copied.");
  await saveShot(page, `${testInfo.project.name}_copy_confirmation`);

  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () => Promise.reject(new Error("denied")),
      },
    });
  });
  await page.reload();
  await page.getByRole("button", { name: "Copy results link" }).click();
  await expect(page.getByLabel(/Copy did not work automatically/)).toBeVisible();
  await expect(page.locator("#manual-link")).toHaveValue(/\/results#v=1/);
  await saveShot(page, `${testInfo.project.name}_copy_fallback`);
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

test("Edit a copy loads the shared answers into the local assessment", async ({ page }) => {
  await page.goto("/assess");
  await page.locator('input[name="ca-adoption"][value="5"]').check();
  await page.goto(sampleResultsPath());
  await page.getByRole("button", { name: "Edit a copy" }).click();
  await expect(page).toHaveURL(/\/assess/);
  await expect(page.locator('input[name="ca-adoption"][value="4"]')).toBeChecked();
  await page.goto("/results");
  await expect(page.getByText("Your assessment")).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit answers" })).toBeVisible();
  await expectScores(page, SAMPLE_SCORES.overall, SAMPLE_SCORES.areas);
});

test("enterprise page is linked from the nav and How it was built", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "Enterprise" }).click();
  await expect(page).toHaveURL(/\/enterprise$/);
  await expect(
    page.getByText("This demo is intentionally lightweight. Here's how it would run in an enterprise."),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Enterprise version" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Generic enterprise flow/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What each piece does" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "01 Sign-in and roles" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "02 No stored passwords" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "03 Reminders and approvals" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "04 AI where it helps" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "05 Saved records and audit trail" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "06 Logging" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Governance" })).toBeVisible();
  await expect(
    page.getByText("Human approval gates: automation never closes a decision on its own; a person approves."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "← Back to How it was built" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/microsoft/i);
  await expect(page).toHaveTitle("Enterprise version | AI-SDLC Maturity Assessor");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "This demo is intentionally lightweight. Here's how it would run in an enterprise.",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://ai-sdlc-maturity-assessor.vercel.app/enterprise",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://ai-sdlc-maturity-assessor.vercel.app/enterprise",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://ai-sdlc-maturity-assessor.vercel.app/og.png",
  );

  await page.goto("/how-it-was-built");
  await expect(page.getByRole("heading", { name: "Enterprise version" })).toBeVisible();
  await expect(
    page.getByText("This demo stays small on purpose: no sign-in and no database."),
  ).toBeVisible();
  await page.getByRole("link", { name: "See how it would run in an enterprise." }).click();
  await expect(page).toHaveURL(/\/enterprise$/);
  await expect(page.getByRole("heading", { name: "Enterprise version" })).toBeVisible();
});

test("how it was built embeds the whiteboard video", async ({ page, request }) => {
  await page.goto("/");
  await page.getByRole("navigation").getByRole("link", { name: "How it was built" }).click();
  await expect(page.getByRole("heading", { name: "How it was built" })).toBeVisible();

  const video = page.locator("video");
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute("poster", "/video/whiteboard-poster.png");
  await expect(video).toHaveAttribute("controls", "");
  await expect(video).toHaveAttribute("preload", "none");
  await expect(video).not.toHaveAttribute("autoplay");
  await expect(video.locator("source")).toHaveAttribute("src", "/video/whiteboard.mp4");
  await expect(video.locator("source")).toHaveAttribute("type", "video/mp4");
  await expect(page.getByText(/60-second whiteboard walkthrough/i)).toBeVisible();

  const mp4 = await request.get("/video/whiteboard.mp4");
  expect(mp4.status()).toBe(200);
  expect(mp4.headers()["content-type"] ?? "").toMatch(/video\/mp4|application\/octet-stream/);

  const poster = await request.get("/video/whiteboard-poster.png");
  expect(poster.status()).toBe(200);
});

test("results empty state", async ({ page }) => {
  await page.goto("/results");
  await expect(page.getByRole("heading", { name: "No completed assessment yet" })).toBeVisible();
});

test("sample link clears the invalid-link error without a refresh", async ({ page }) => {
  for (const path of ["/results#garbage", "/roadmap#garbage"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "This results link cannot be opened" })).toBeVisible();
    await page.getByRole("link", { name: "See sample results" }).click();
    await expect(page.getByText("Fictional sample · Northbridge Retail")).toBeVisible();
    await expect(page.getByRole("heading", { name: "2.4 / 5" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "This results link cannot be opened" })).toHaveCount(0);
    await expect(page).toHaveURL(/#v=1&a=443332212221223332/);
  }
});

test("changing assessment step scrolls to the top and focuses the step heading", async ({
  page,
}) => {
  await page.goto("/assess");
  await answerCurrentStep(page, "3");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.getByRole("button", { name: "Next" }).click();
  const heading = page.getByRole("heading", { name: "AI code review & testing" });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  const top = await heading.evaluate((element) => element.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
  expect(top).toBeLessThan(180);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(40);
});

test("validation message clears once every question in the step is answered", async ({
  page,
}) => {
  await page.goto("/assess");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("p.alert")).toContainText("Answer every question");
  await answerCurrentStep(page, "2");
  await expect(page.locator("p.alert")).toHaveCount(0);
});

test("header stays at the top while the page scrolls", async ({ page }) => {
  await page.goto("/assess");
  await expect(page.getByRole("heading", { name: "AI coding assistants" })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 700));
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  const headerTop = await page.locator(".site-header").evaluate((element) => element.getBoundingClientRect().top);
  expect(headerTop).toBeGreaterThanOrEqual(0);
  expect(headerTop).toBeLessThanOrEqual(1);
});

test("unknown pages offer a way back home", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page.getByRole("heading", { name: "AI-SDLC Maturity Assessor" })).toBeVisible();
});

test("malformed fragments show the invalid-link error", async ({ page }) => {
  for (const path of ["/results#garbage", "/results#a=123", "/roadmap#garbage", "/roadmap#a=123"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "This results link cannot be opened" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start assessment" })).toBeVisible();
    await expect(page.getByRole("link", { name: "See sample results" })).toBeVisible();
    await expect(page.locator("body")).not.toContainText("<script>");
  }
});

test("own assessment stays personal after the roadmap round trip", async ({ page }) => {
  await completeAssessment(page);
  await expect(page.getByText("Your assessment")).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit answers" })).toBeVisible();

  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page).toHaveURL(/\/roadmap$/);
  await page.getByLabel(/Team size/).fill("42");
  await expect(page.getByText("Team size: 42 engineers")).toBeVisible();

  await page.getByRole("link", { name: "Back to results" }).click();
  await expect(page).toHaveURL(/\/results$/);
  await expect(page.getByText("Your assessment")).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit answers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit a copy" })).toHaveCount(0);
  await expect(page.getByText("You are viewing a shared result")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "3.2 / 5" })).toBeVisible();

  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page.getByText("Team size: 42 engineers")).toBeVisible();
});

test("skip to content keeps the results fragment", async ({ page }) => {
  await page.goto(sampleResultsPath());
  await expect(page.getByRole("heading", { name: "2.4 / 5" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await visibleFocus(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/results#v=1/);
  await expect(page.getByRole("heading", { name: "2.4 / 5" })).toBeVisible();
  await expect(page.locator("#main")).toBeFocused();
});

test("keyboard can complete the full assessment with visible focus", async ({ page }) => {
  await page.goto("/assess");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await visibleFocus(page);

  for (let step = 0; step < 6; step += 1) {
    const groups = page.locator("fieldset.question");
    const count = await groups.count();
    for (let index = 0; index < count; index += 1) {
      const radio = groups.nth(index).locator('input[value="3"]');
      await radio.focus();
      await visibleFocus(page);
      await page.keyboard.press("Space");
      await expect(radio).toBeChecked();
    }
    const next = page.getByRole("button", { name: step === 5 ? "See results" : "Next" });
    await next.focus();
    await visibleFocus(page);
    await page.keyboard.press("Enter");
  }

  await expect(page.getByRole("heading", { name: "3.0 / 5" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Edit answers" })).toBeVisible();
});

test("pages do not overflow at 375 pixels wide", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const paths = ["/", "/assess", sampleResultsPath(), "/roadmap", "/how-it-was-built", "/enterprise"];
  for (const path of paths) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(overflow, path).toBe(false);
    await expectTapTargets(page);
  }
});

test("tap targets on every page are at least 44 by 44 pixels", async ({ page }) => {
  const paths = [
    "/",
    "/assess",
    "/results",
    sampleResultsPath(),
    `/roadmap${sampleResultsPath().slice("/results".length)}`,
    "/how-it-was-built",
    "/enterprise",
  ];
  for (const path of paths) {
    await page.goto(path);
    await expectTapTargets(page);
  }
});

test("all-low and all-high roadmaps", async ({ page }, testInfo) => {
  await page.goto("/results#v=1&a=111111111111111111&t=20&s=0");
  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page.getByRole("heading", { name: "30/60/90-day roadmap" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Quick wins" })).toBeVisible();
  await saveShot(page, `${testInfo.project.name}_roadmap_all_low`);

  await page.goto("/results#v=1&a=555555555555555555&t=20&s=0");
  await page.getByRole("link", { name: "See 30/60/90-day roadmap" }).click();
  await expect(page.getByText(/Every area is already AI-native|maintenance|Keep the measurement cadence/i).first()).toBeVisible();
  await saveShot(page, `${testInfo.project.name}_roadmap_all_high`);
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
