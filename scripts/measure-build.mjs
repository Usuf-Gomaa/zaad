import {
  readFileSync,
  readdirSync,
  statSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { resolve } from "node:path";
const root = "dist";
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walk(`${dir}/${entry.name}`)
      : [`${dir}/${entry.name}`],
  );
const files = walk(root).map((path) => ({
  path: path.slice(root.length + 1),
  bytes: statSync(path).size,
}));
const sw = readFileSync(`${root}/sw.js`, "utf8");
const precacheUrls = [
  ...new Set(
    [...sw.matchAll(/"?url"?\s*:\s*"([^"]+)"/g)].map((match) => match[1]),
  ),
].filter((path) => existsSync(resolve(root, path)));
if (!precacheUrls.length) throw Error("No precache entries measured");
const coreCacheBytes = precacheUrls.reduce(
  (sum, path) => sum + statSync(resolve(root, path)).size,
  0,
);
const html = readFileSync(`${root}/index.html`, "utf8");
const initialEntry = html.match(/<script[^>]+src="([^"]+)"/)?.[1];
const entryFile = initialEntry
  ? resolve(root, initialEntry.replace(/^\//, ""))
  : null;
const javascript = files
  .filter((file) => file.path.endsWith(".js"))
  .map((file) => {
    const data = readFileSync(`${root}/${file.path}`);
    return {
      ...file,
      gzipBytes: gzipSync(data).length,
      brotliBytes: brotliCompressSync(data).length,
    };
  });
const result = {
  version: JSON.parse(readFileSync("package.json", "utf8")).version,
  measuredAt: new Date().toISOString(),
  artifactBytes: files.reduce((sum, file) => sum + file.bytes, 0),
  precacheEntries: precacheUrls.length,
  coreCacheBytes,
  initialEntry: initialEntry,
  initialEntryBytes: entryFile ? statSync(entryFile).size : null,
  javascript,
  fontBytes: files
    .filter((file) => /\.woff2?$/.test(file.path))
    .reduce((sum, file) => sum + file.bytes, 0),
  approvedReferencePackBytes: 0,
  budgets: {
    coreShellBytes: 3 * 1024 * 1024,
    quranPackBytes: 15 * 1024 * 1024,
    referenceContentBytes: 30 * 1024 * 1024,
  },
  caveats: [
    "Raw cached response payload bytes exclude browser cache/DB metadata and temporary update copies.",
    "Compression sizes are local estimates, not proof of production transfer encoding.",
    "Quran/reference pack budgets are provisional; no corpus is installed in M04.",
    "Runtime memory, personal DB storage and CPU are not artifact sizes.",
  ],
};
mkdirSync("test-results", { recursive: true });
writeFileSync(
  "test-results/build-metrics.json",
  JSON.stringify(result, null, 2) + "\n",
);
console.log(JSON.stringify(result, null, 2));
if (coreCacheBytes > result.budgets.coreShellBytes)
  throw Error("Core shell exceeds provisional 3 MiB budget");
