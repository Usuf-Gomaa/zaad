import { test, expect } from "@playwright/test";

test("new personal duas focus and scroll into view; language changes retain text and stable controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/duas");
  await page.getByLabel("ابحث في دعواتك", { exact: true }).fill("no-match-fixture");
  await page.getByLabel("التصنيف", { exact: true }).selectOption("1");
  await page
    .getByRole("button", { name: "دعاء جديد", exact: true })
    .first()
    .click();
  const text = page.getByLabel("نص الدعاء", { exact: true });
  await expect(text).toBeFocused();
  await expect(page.getByLabel("ابحث في دعواتك", { exact: true })).toHaveValue("");
  const box = await text.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeLessThan(700);
  await text.fill("Exact personal text — دعاء شخصي  🌿");
  const before = await page.locator(".language-select").boundingBox();
  await page.getByLabel("اللغة", { exact: true }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.getByLabel("Du’a text", { exact: true })).toHaveValue(
    "Exact personal text — دعاء شخصي  🌿",
  );
  const after = await page.locator(".language-select").boundingBox();
  expect(Math.abs(before!.width - after!.width)).toBeLessThan(1);
  await page.goto("/modules");
  await expect(page.locator(".module-card [data-module-icon]")).toHaveCount(11);
  for (const path of ["/quran", "/adhkar", "/hajj", "/more"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/M0[0-9]/);
  }
});

test("informational dialogs support backdrop and Escape; reduced motion and mobile reflow remain usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/umrah");
  await page
    .getByRole("button", { name: "حالة الأدلة والمراجعة", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "حالة الأدلة والمراجعة", exact: true })).toBeFocused();
  await page
    .getByRole("button", { name: "حالة الأدلة والمراجعة", exact: true })
    .click();
  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const language of ["ar", "en"]) {
    await page
      .getByLabel("اللغة", { exact: true })
      .selectOption(language);
    for (const path of ["/", "/duas", "/modules", "/umrah"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await page.setViewportSize({ width: 320, height: 850 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      ).toBe(true);
    }
  }
  expect(
    await page
      .locator("button")
      .first()
      .evaluate((e) => getComputedStyle(e).transitionDuration),
  ).toBe("0s");
});
