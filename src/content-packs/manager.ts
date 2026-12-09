import { isModuleId } from "../app/modules";
import { secureId } from "../shared/ids";
import { queuedMutation } from "../shared/repository";
import { writesFrozen } from "../pwa/write-barrier";
import {
  approvedPackCatalog,
  packCachePrefix,
  packIndexCache,
  packLimits,
  type PackManifest,
  type PackReceipt,
} from "./contracts";
export type PackProgress = { completed: number; total: number; bytes: number };
function validateManifest(manifest: PackManifest) {
  if (
    !/^[a-z0-9-]{1,60}$/.test(manifest.id) ||
    !isModuleId(manifest.module) ||
    !/^[A-Za-z0-9._+-]{1,64}$/.test(manifest.edition) ||
    !manifest.assets.length ||
    manifest.assets.length > packLimits.files
  )
    throw Error("packs.invalid");
  const urls = new Set();
  for (const asset of manifest.assets) {
    if (
      !/^\/packs\/[a-zA-Z0-9_./-]+$/.test(asset.url) ||
      asset.url.includes("..") ||
      asset.url.includes("//") ||
      urls.has(asset.url) ||
      !/^[a-f0-9]{64}$/.test(asset.sha256) ||
      !Number.isSafeInteger(asset.bytes) ||
      asset.bytes < 1 ||
      asset.bytes > packLimits.fileBytes
    )
      throw Error("packs.invalid");
    urls.add(asset.url);
  }
  if (
    manifest.assets.reduce((sum, asset) => sum + asset.bytes, 0) >
    packLimits.packBytes
  )
    throw Error("packs.tooLarge");
}
const json = (value: unknown) =>
  new Response(JSON.stringify(value), {
    headers: { "Content-Type": "application/json" },
  });
async function verifiedBytes(
  response: Response,
  expectedBytes: number,
  expectedHash: string,
) {
  if (
    !response.ok ||
    /text\/html/i.test(response.headers.get("content-type") || "")
  )
    throw Error("packs.downloadFailed");
  const reader = response.body?.getReader();
  if (!reader) throw Error("packs.unsupported");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > expectedBytes) {
        await reader.cancel();
        throw Error("packs.integrity");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  if (size !== expectedBytes) throw Error("packs.integrity");
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = [...new Uint8Array(digest)]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
  if (hash !== expectedHash) throw Error("packs.integrity");
  return bytes;
}
export class ContentPackManager {
  constructor(
    private readonly storage: CacheStorage,
    private readonly catalog: readonly PackManifest[] = approvedPackCatalog,
    private readonly fetcher: typeof fetch = fetch,
    private readonly origin = location.origin,
  ) {}
  private indexUrl(id: string) {
    return `${this.origin}/__zaad_pack_index__/${id}`;
  }
  private ownCache(name: unknown, id: string): name is string {
    return (
      typeof name === "string" &&
      name.startsWith(`${packCachePrefix}${id}:`) &&
      name.length < 250
    );
  }
  private async receipt(id: string): Promise<PackReceipt | undefined> {
    if (!/^[a-z0-9-]{1,60}$/.test(id)) throw Error("packs.invalid");
    const index = await this.storage.open(packIndexCache);
    const cached = await index.match(this.indexUrl(id));
    if (!cached) return undefined;
    let receipt: PackReceipt;
    try {
      receipt = await cached.json();
    } catch {
      throw Error("packs.invalid");
    }
    validateManifest(receipt.manifest);
    if (
      !this.catalog.some(
        (allowed) =>
          JSON.stringify(allowed) === JSON.stringify(receipt.manifest),
      )
    )
      throw Error("packs.notApproved");
    if (
      receipt.manifest.id !== id ||
      !this.ownCache(receipt.cacheName, id) ||
      (receipt.previousCacheName &&
        !this.ownCache(receipt.previousCacheName, id))
    )
      throw Error("packs.invalid");
    return receipt;
  }
  async installed(): Promise<PackReceipt[]> {
    const index = await this.storage.open(packIndexCache);
    const rows: PackReceipt[] = [];
    for (const request of await index.keys()) {
      const url = new URL(request.url);
      const id = url.pathname.split("/").pop()!;
      if (
        url.origin !== this.origin ||
        !url.pathname.startsWith("/__zaad_pack_index__/")
      )
        continue;
      const receipt = await this.receipt(id);
      if (receipt) rows.push(receipt);
    }
    return rows;
  }
  async install(
    manifest: PackManifest,
    options: {
      signal?: AbortSignal;
      progress?: (value: PackProgress) => void;
    } = {},
  ) {
    validateManifest(manifest);
    if (
      !this.catalog.some(
        (allowed) => JSON.stringify(allowed) === JSON.stringify(manifest),
      )
    )
      throw Error("packs.notApproved");
    // Content failures do not poison the personal save queue. The caller still receives an error.
    const outcome = await queuedMutation(async () => {
      let candidate: string | undefined;
      try {
        const old = await this.receipt(manifest.id);
        const others = await this.installed();
        const total =
          others
            .filter((row) => row.manifest.id !== manifest.id)
            .reduce(
              (sum, row) =>
                sum + row.manifest.assets.reduce((n, a) => n + a.bytes, 0),
              0,
            ) + manifest.assets.reduce((sum, a) => sum + a.bytes, 0);
        if (total > packLimits.referenceBytes) throw Error("packs.tooLarge");
        candidate = `${packCachePrefix}${manifest.id}:${manifest.edition}:${secureId()}`;
        const cache = await this.storage.open(candidate);
        let bytes = 0,
          completed = 0;
        for (const asset of manifest.assets) {
          if (options.signal?.aborted) throw Error("packs.cancelled");
          const response = await this.fetcher(new URL(asset.url, this.origin), {
            signal: options.signal,
            cache: "no-store",
            credentials: "same-origin",
          });
          if (response.redirected) throw Error("packs.downloadFailed");
          const verified = await verifiedBytes(
            response,
            asset.bytes,
            asset.sha256,
          );
          if (writesFrozen() || options.signal?.aborted)
            throw Error(
              options.signal?.aborted ? "packs.cancelled" : "update.locked",
            );
          await cache.put(
            new URL(asset.url, this.origin),
            new Response(verified, {
              headers: {
                "Content-Type":
                  response.headers.get("content-type") ||
                  "application/octet-stream",
              },
            }),
          );
          bytes += verified.byteLength;
          completed++;
          options.progress?.({
            bytes,
            completed,
            total: manifest.assets.length,
          });
        }
        if (writesFrozen() || options.signal?.aborted)
          throw Error(
            options.signal?.aborted ? "packs.cancelled" : "update.locked",
          );
        await cache.put(
          `${this.origin}/__zaad_pack_manifest__`,
          json(manifest),
        );
        const receipt: PackReceipt = {
          manifest,
          cacheName: candidate,
          ...(old ? { previousCacheName: old.cacheName } : {}),
          installedAt: new Date().toISOString(),
        };
        const index = await this.storage.open(packIndexCache);
        // Single pointer is published only after every asset is verified. Old active remains until here.
        await index.put(this.indexUrl(manifest.id), json(receipt));
        candidate = undefined;
        // Keep one verified predecessor. Cleanup failure must not claim the successful install failed.
        if (
          old?.previousCacheName &&
          this.ownCache(old.previousCacheName, manifest.id)
        )
          await this.storage.delete(old.previousCacheName).catch(() => false);
        return { ok: true as const, receipt };
      } catch (error) {
        if (candidate) await this.storage.delete(candidate).catch(() => false);
        return { ok: false as const, error };
      }
    });
    if (!outcome.ok) throw outcome.error;
    return outcome.receipt;
  }
  async readVerifiedAsset(id: string, assetUrl: string) {
    const receipt = await this.receipt(id);
    if (!receipt) throw Error("packs.unavailable");
    const asset = receipt.manifest.assets.find((a) => a.url === assetUrl);
    if (!asset) throw Error("packs.invalid");
    const response = await (
      await this.storage.open(receipt.cacheName)
    ).match(new URL(asset.url, this.origin));
    if (!response) throw Error("packs.unavailable");
    return verifiedBytes(response, asset.bytes, asset.sha256);
  }
  async remove(id: string) {
    return queuedMutation(async () => {
      const receipt = await this.receipt(id);
      if (!receipt) return;
      if (writesFrozen()) throw Error("update.locked");
      await (await this.storage.open(packIndexCache)).delete(this.indexUrl(id));
      for (const name of [receipt.cacheName, receipt.previousCacheName])
        if (this.ownCache(name, id)) await this.storage.delete(name);
      // No IndexedDB API, personal/editorial store or Workbox cache deletion occurs here.
    });
  }
}
