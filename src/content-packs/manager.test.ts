/// <reference types="node" />
import { webcrypto, createHash } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ContentPackManager } from "./manager";
import {
  packIndexCache,
  packCachePrefix,
  type PackManifest,
} from "./contracts";
import { saves } from "../db";
import { freezeWrites } from "../pwa/write-barrier";
class MemoryCache {
  rows = new Map<string, Response>();
  key(input: RequestInfo | URL) {
    return typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : input.url;
  }
  async put(input: RequestInfo | URL, response: Response) {
    this.rows.set(this.key(input), response.clone());
  }
  async match(input: RequestInfo | URL) {
    return this.rows.get(this.key(input))?.clone();
  }
  async delete(input: RequestInfo | URL) {
    return this.rows.delete(this.key(input));
  }
  async keys() {
    return [...this.rows.keys()].map((key) => new Request(key));
  }
}
class MemoryStorage {
  caches = new Map<string, MemoryCache>();
  async open(name: string) {
    if (!this.caches.has(name)) this.caches.set(name, new MemoryCache());
    return this.caches.get(name)!;
  }
  async keys() {
    return [...this.caches.keys()];
  }
  async delete(name: string) {
    return this.caches.delete(name);
  }
}
const source = "Nonreligious offline fixture 🌿";
const asset = {
  url: "/packs/test-fixture/chunk.txt",
  bytes: new TextEncoder().encode(source).byteLength,
  sha256: createHash("sha256").update(source).digest("hex"),
};
const manifest = (edition: string): PackManifest => ({
  id: "test-fixture",
  module: "tools",
  edition,
  assets: [asset],
});
let storage: MemoryStorage;
const manager = (
  catalog = [manifest("1"), manifest("2")],
  fetcher = vi.fn(
    async () =>
      new Response(source, { headers: { "Content-Type": "text/plain" } }),
  ),
) =>
  new ContentPackManager(
    storage as unknown as CacheStorage,
    catalog,
    fetcher as typeof fetch,
    "https://zaad.test",
  );
beforeEach(async () => {
  freezeWrites(false);
  await saves.enqueue(async () => {});
  vi.stubGlobal("crypto", webcrypto);
  storage = new MemoryStorage();
});
afterEach(async () => {
  freezeWrites(false);
  await saves.enqueue(async () => {});
  vi.unstubAllGlobals();
});
it("publishes only fully verified assets, retains one previous valid edition and reads lazily", async () => {
  const service = manager();
  const first = await service.install(manifest("1"));
  expect(
    new TextDecoder().decode(
      await service.readVerifiedAsset("test-fixture", asset.url),
    ),
  ).toBe(source);
  const second = await service.install(manifest("2"));
  expect(second.previousCacheName).toBe(first.cacheName);
  expect(await storage.keys()).toContain(first.cacheName);
  expect((await service.installed())[0].manifest.edition).toBe("2");
});
it("preserves the active edition on bad digest, oversized body and failed pointer commit, then retries", async () => {
  const first = await manager().install(manifest("1"));
  const wrong = vi.fn(
    async () =>
      new Response(source.replace("N", "X"), {
        headers: { "Content-Type": "text/plain" },
      }),
  );
  await expect(
    manager(undefined, wrong).install(manifest("2")),
  ).rejects.toThrow("packs.integrity");
  const oversized = vi.fn(
    async () =>
      new Response(source + "overflow", {
        headers: { "Content-Type": "text/plain" },
      }),
  );
  await expect(
    manager(undefined, oversized).install(manifest("2")),
  ).rejects.toThrow("packs.integrity");
  expect((await manager().installed())[0].cacheName).toBe(first.cacheName);
  const index = await storage.open(packIndexCache);
  const put = vi
    .spyOn(index, "put")
    .mockRejectedValueOnce(
      new DOMException("Synthetic quota", "QuotaExceededError"),
    );
  await expect(manager().install(manifest("2"))).rejects.toThrow();
  expect((await manager().installed())[0].cacheName).toBe(first.cacheName);
  put.mockRestore();
  await expect(manager().install(manifest("2"))).resolves.toBeTruthy();
});
it("rejects unapproved manifests, traversal, redirected/HTML content and cancellation", async () => {
  await expect(manager([]).install(manifest("1"))).rejects.toThrow(
    "packs.notApproved",
  );
  const bad = {
    ...manifest("1"),
    assets: [{ ...asset, url: "/packs/../review" }],
  };
  await expect(manager([bad]).install(bad)).rejects.toThrow("packs.invalid");
  const html = vi.fn(
    async () =>
      new Response("<html>shell</html>", {
        headers: { "Content-Type": "text/html" },
      }),
  );
  await expect(manager(undefined, html).install(manifest("1"))).rejects.toThrow(
    "packs.downloadFailed",
  );
  const signal = AbortSignal.abort();
  await expect(manager().install(manifest("1"), { signal })).rejects.toThrow(
    "packs.cancelled",
  );
  expect(await manager().installed()).toEqual([]);
});
it("removes only owned reconstructible pack caches, preserving Workbox and unrelated data", async () => {
  await storage.open("workbox-app-shell");
  await storage.open("other-application");
  await manager().install(manifest("1"));
  await manager().install(manifest("2"));
  await manager().remove("test-fixture");
  expect(
    (await storage.keys()).some((key) => key.startsWith(packCachePrefix)),
  ).toBe(false);
  expect(await storage.keys()).toContain("workbox-app-shell");
  expect(await storage.keys()).toContain("other-application");
});
