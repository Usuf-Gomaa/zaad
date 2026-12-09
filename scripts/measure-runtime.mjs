// Isolated synthetic browser measurements; never uses an existing browser profile.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const origin = "http://127.0.0.1:4290";
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4290",
    "--strictPort",
  ],
  { windowsHide: true, stdio: "ignore" },
);
let browser;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(origin)).ok) {
        ready = true;
        break;
      }
    } catch {
      /* wait for local server */
    }
    await sleep(100);
  }
  if (!ready) throw Error("Measurement preview did not start");
  browser = await chromium.launch();
  const samples = [];
  for (let run = 0; run < 5; run++) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Performance.enable");
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (document.querySelector("h1")) {
          window.__zaadHeadingMs = performance.now();
          observer.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto(origin);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      // First visit is intentionally uncontrolled: the worker does not claim clients.
      // ready confirms activation/precache; do not wait forever for controllerchange.
    });
    const startup = await page.evaluate(() => ({
      headingMs: window.__zaadHeadingMs,
      fcpMs:
        performance.getEntriesByName("first-contentful-paint")[0]?.startTime ??
        null,
      transferBytes: performance
        .getEntriesByType("resource")
        .reduce((sum, entry) => sum + entry.transferSize, 0),
    }));
    const routeStart = performance.now();
    await page
      .getByRole("link", { name: "استكشف أقسام زاد", exact: true })
      .click();
    await page.locator("[data-module-id]").first().waitFor();
    const routeAutomationMs = performance.now() - routeStart;
    const cache = await page.evaluate(async () => {
      const keys = await caches.keys();
      let bytes = 0,
        entries = 0;
      for (const key of keys) {
        const cache = await caches.open(key);
        for (const request of await cache.keys()) {
          const response = await cache.match(request);
          bytes += (await response.arrayBuffer()).byteLength;
          entries++;
        }
      }
      return {
        keys,
        entries,
        responsePayloadBytes: bytes,
        originEstimate: await navigator.storage.estimate(),
      };
    });
    const metrics = (await cdp.send("Performance.getMetrics")).metrics;
    samples.push({
      ...startup,
      routeAutomationMs,
      cache,
      jsHeapUsedBytes:
        metrics.find((m) => m.name === "JSHeapUsedSize")?.value ?? null,
      taskDurationSeconds:
        metrics.find((m) => m.name === "TaskDuration")?.value ?? null,
    });
    await context.close();
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(origin + "/more");
  await page.getByLabel("اللغة", { exact: true }).selectOption("en");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  const dailySelections = Array.from({ length: 1000 }, (_, index) => {
    const day = new Date(Date.UTC(2020, 0, index + 1))
      .toISOString()
      .slice(0, 10);
    return {
      id: `quran:${day}`,
      module: "quran",
      localDay: day,
      recordId: `fixture-${index}`,
      edition: "synthetic-only",
      shown: true,
      selectedAt: index,
    };
  });
  const fixture = JSON.stringify({
    format: "zaad-modules",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { preferences: [], dailySelections },
  });
  const before = await page.evaluate(() => navigator.storage.estimate());
  page.once("dialog", (dialog) => dialog.accept());
  const importStart = performance.now();
  await page
    .getByLabel("Import module backup without replacing data", { exact: true })
    .setInputFiles({
      name: "synthetic.json",
      mimeType: "application/json",
      buffer: Buffer.from(fixture),
    });
  await page
    .getByText("Module data imported without changing existing records.", {
      exact: true,
    })
    .waitFor();
  const importMs = performance.now() - importStart;
  const exportStart = performance.now();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export module backup", exact: true })
    .click();
  const exported = readFileSync(await (await download).path());
  const exportMs = performance.now() - exportStart;
  if (JSON.parse(exported).data.dailySelections.length !== 1000)
    throw Error("Measurement fixture did not round-trip");
  const after = await page.evaluate(() => navigator.storage.estimate());
  await context.close();
  const median = (values) =>
    [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const result = {
    measuredAt: new Date().toISOString(),
    browser: browser.version(),
    samples,
    medians: {
      coldHeadingMs: median(samples.map((s) => s.headingMs)),
      routeAutomationMs: median(samples.map((s) => s.routeAutomationMs)),
      jsHeapUsedBytes: median(samples.map((s) => s.jsHeapUsedBytes)),
    },
    syntheticModuleBackup: {
      records: 1000,
      inputBytes: Buffer.byteLength(fixture),
      exportedBytes: exported.length,
      importAutomationMs: importMs,
      exportAutomationMs: exportMs,
      originEstimateBefore: before,
      originEstimateAfter: after,
    },
    limitations: [
      "Desktop Chromium, isolated new contexts, loopback Vite preview, no WAN/mobile network; not physical-device/Safari validation.",
      "Timings include browser automation overhead and are observations, not acceptance guarantees.",
      "JS heap is not total browser/process RAM. Origin estimates include caches and database metadata; they are not exact per-database sizes.",
      "No same-database comparator: these measurements do not establish a performance benefit from database separation.",
      "No approved Quran corpus/search or pack installed. Search/full-corpus measurements remain future gates.",
      "Resource transfer sum covers page requests, not service-worker precache downloads. Cold means new browser context, not cleared OS/server filesystem caches.",
    ],
  };
  mkdirSync("test-results", { recursive: true });
  writeFileSync(
    "test-results/runtime-metrics.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill();
}
