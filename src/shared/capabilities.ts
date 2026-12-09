export type Capabilities = ReturnType<typeof detectCapabilities>;
export function detectCapabilities(scope: typeof globalThis = globalThis) {
  const nav =
    typeof scope.navigator === "undefined" ? undefined : scope.navigator;
  return {
    indexedDb: typeof scope.indexedDB !== "undefined",
    offlineCache:
      typeof scope.caches !== "undefined" &&
      typeof scope.crypto?.subtle?.digest === "function",
    serviceWorker: !!nav && "serviceWorker" in nav,
    storageEstimate: typeof nav?.storage?.estimate === "function",
    persistentStorage: typeof nav?.storage?.persist === "function",
    clipboard: typeof nav?.clipboard?.writeText === "function",
    share: typeof nav?.share === "function",
    geolocation: !!nav && "geolocation" in nav,
    fileImport: typeof scope.FileReader !== "undefined",
    fileDownload:
      typeof scope.URL?.createObjectURL === "function" &&
      typeof scope.document !== "undefined" &&
      "download" in scope.document.createElement("a"),
  };
}
export async function originStorageEstimate() {
  if (!detectCapabilities().storageEstimate) return null;
  try {
    const estimate = await navigator.storage.estimate();
    return { usage: estimate.usage ?? null, quota: estimate.quota ?? null };
  } catch {
    return null;
  }
}
