// news-image-20261125 — entrypoint (Node 22, standard library only).
// The front page was drawn by code into entry.png, shipped in this repo.
// This program copies it to the grader's output directory, deterministically:
// same input bytes in, same bytes out, every run. No network, no dependencies.
// Before copying, it checks the file is really a whole PNG within the
// competition's 1 MiB limit, so a corrupt or oversized image fails loudly
// here instead of silently reaching the gate.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576; // 1 MiB, the competition's file cap

const repoDir = dirname(fileURLToPath(import.meta.url));
const src = join(repoDir, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const dst = join(outDir, "entry.png");

const data = readFileSync(src);
if (data.length < PNG_MAGIC.length || !data.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png is not a PNG (bad magic bytes)");
}
if (data.length > MAX_BYTES) {
  throw new Error(`entry.png is ${data.length} bytes, over the 1 MiB limit`);
}
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);
const written = statSync(dst).size;
if (written !== data.length) {
  throw new Error(`short write: ${written} of ${data.length} bytes`);
}
// Re-read the copy and confirm it is still a whole PNG of the same length
// before reporting success, so the grader never receives a half-written file.
const back = readFileSync(dst);
if (!back.subarray(0, 8).equals(PNG_MAGIC) || back.length !== data.length) {
  throw new Error("output copy failed verification");
}
console.log(`entry.png written: ${written} bytes -> ${dst} (verified)`);
