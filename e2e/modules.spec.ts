import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("module directory, honest planned routes and saved shortcuts work in both directions offline", async ({
  page,
  context,
}) => {
  await page.goto("/modules");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("[data-module-id]")).toHaveCount(11);
  await page.getByLabel("اللغة", { exact: true }).selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  const planner = page.locator('[data-module-id="planner"]');
  await planner
    .getByRole("button", {
      name: "Pin Daily planner to quick access",
      exact: true,
    })
    .click();
  await expect(planner.getByRole("button")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  for (const [path, title] of [
    ["/quran", "Quran"],
    ["/adhkar", "Adhkar"],
    ["/dua-library", "Referenced du’a library"],
    ["/dua-library/ruqyah", "Ruqyah"],
    ["/prayer-times", "Prayer times"],
    ["/fasting", "Fasting"],
    ["/hajj", "Hajj"],
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "This section is planned and its features are not implemented yet. Existing tools remain available.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator("[data-record-id]")).toHaveCount(0);
  }
  await page.goto("/modules");
  await expect(
    page.locator('[data-module-id="planner"]').getByRole("button"),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Language", { exact: true }).selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/m04-directory-ar-320.png",
    fullPage: true,
  });
});
test("independent module import conflicts roll back and do not change personal backup v2", async ({
  page,
}) => {
  await page.goto("/modules");
  await page.getByLabel("اللغة", { exact: true }).selectOption("en");
  await page.locator('[data-module-id="umrah"]').getByRole("button").click();
  await expect(
    page.locator('[data-module-id="umrah"]').getByRole("button"),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/more");
  async function download(name: string) {
    const promise = page.waitForEvent("download");
    await page.getByRole("button", { name, exact: true }).click();
    return JSON.parse(readFileSync((await (await promise).path())!, "utf8"));
  }
  const personal = await download("Export JSON backup");
  const moduleBackup = await download("Export module backup");
  expect(personal.format).toBe("zaad");
  expect(personal.version).toBe(2);
  expect(moduleBackup.format).toBe("zaad-modules");
  expect(moduleBackup.version).toBe(1);
  const conflict = structuredClone(moduleBackup);
  conflict.data.preferences[0].pinned = false;
  conflict.data.preferences.unshift({
    id: "tools",
    pinned: true,
    order: 1,
    updatedAt: 1,
  });
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByLabel("Import module backup without replacing data", { exact: true })
    .setInputFiles({
      name: "module-conflict.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(conflict)),
    });
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Module data conflicts with existing records." }),
  ).toBeVisible();
  expect((await download("Export module backup")).data).toEqual(
    moduleBackup.data,
  );
  expect((await download("Export JSON backup")).data).toEqual(personal.data);
  await page.screenshot({
    path: "test-results/m04-storage-en.png",
    fullPage: true,
  });
});
