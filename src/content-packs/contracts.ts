import type { ModuleId } from "../app/modules";
export type PackAsset = Readonly<{
  url: string;
  sha256: string;
  bytes: number;
}>;
export type PackManifest = Readonly<{
  id: string;
  module: ModuleId;
  edition: string;
  assets: readonly PackAsset[];
}>;
export type PackReceipt = {
  manifest: PackManifest;
  cacheName: string;
  previousCacheName?: string;
  installedAt: string;
};
export const packCachePrefix = "zaad-content-pack:v1:";
export const packIndexCache = "zaad-pack-index:v1";
export const packLimits = {
  fileBytes: 2 * 1024 * 1024,
  packBytes: 15 * 1024 * 1024,
  referenceBytes: 30 * 1024 * 1024,
  files: 256,
} as const;
// Deliberately empty: no new Quran/adhkar/Hajj corpus is approved or shipped in M04.
// Future additions require the real per-record/corpus approval workflow and leak checks.
export const approvedPackCatalog: readonly PackManifest[] = [];
