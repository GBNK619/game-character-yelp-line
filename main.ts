import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "★★☆☆☆ He has died to the same trap eleven times and calls it exploration. I carry the sword, the shield, and somehow also the blame. Would respawn for anyone else.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 199;

function validateEntry(entry: string): void {
  const characterCount = [...entry].length;
  if (characterCount < MIN_LENGTH || characterCount > MAX_LENGTH) {
    throw new Error(
      `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters; got ${characterCount}.`,
    );
  }

  if (/[\r\n]/.test(entry)) {
    throw new Error("Entry must be exactly one line with no newline characters.");
  }

  if (entry !== entry.trim()) {
    throw new Error("Entry must not have leading or trailing whitespace.");
  }

  // Round-trip through UTF-8 bytes to prove the star glyphs and every
  // other character survive encoding exactly as written.
  const encoded = new TextEncoder().encode(entry);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== entry) {
    throw new Error("Entry failed its UTF-8 round-trip check.");
  }
}

function resolveOutputPath(): string {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return path.join(outputDir, "entry.txt");
}

function main(): void {
  validateEntry(ENTRY);

  const outputPath = resolveOutputPath();
  mkdirSync(path.dirname(outputPath), { recursive: true });

  // Write the exact entry bytes: UTF-8, no trailing newline.
  writeFileSync(outputPath, ENTRY, "utf8");
}

const invokedPath = process.argv[1];
if (invokedPath && path.resolve(invokedPath) === fileURLToPath(import.meta.url)) {
  main();
}
