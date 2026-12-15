/**
 * Missed the 9 AM Call — one-line excuse entry.
 *
 * Writes exactly one excuse line to entry.txt (MAKEFUN_OUTPUT_DIR first,
 * then /output, then beside this file as a fallback). The line is a fixed,
 * deterministic string gated to 1-120 characters, a single line, UTF-8
 * encoded with no trailing newline added.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "Sorry, I joined at 8:59, gave my full update to yesterday's empty meeting link, and nobody clapped.";

function resolveOutputPath(): string {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (outputDir) {
    return join(outputDir, "entry.txt");
  }
  return "/output/entry.txt";
}

function fallbackOutputPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "entry.txt");
}

function validateLine(line: string): void {
  if (line.length === 0 || line.length > 120) {
    throw new Error("Entry line length must be between 1 and 120 characters.");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry line must be a single line without newline characters.");
  }
  if (line !== line.trim()) {
    throw new Error("Entry line must not have leading or trailing whitespace.");
  }
  // Reject C0/C1 control characters (tab included): only printable text.
  if (/[\u0000-\u001F\u007F-\u009F]/u.test(line)) {
    throw new Error("Entry line must contain only printable characters.");
  }
}

import { readFileSync } from "node:fs";

function writeEntryFile(path: string): void {
  // Explicitly create the parent directory first so a missing output
  // folder is not mistaken for a write failure, then write UTF-8 bytes
  // with an explicit encoding option.
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, ENTRY_LINE, { encoding: "utf8" });
  // Final self-check: read the file back and confirm the bytes on disk
  // are exactly the expected UTF-8 encoding of the entry line.
  const written = readFileSync(path);
  const expectedBytes = Buffer.byteLength(ENTRY_LINE, "utf8");
  if (written.byteLength !== expectedBytes || written.toString("utf8") !== ENTRY_LINE) {
    throw new Error(
      `Entry self-check failed: wrote ${written.byteLength} bytes, expected ${expectedBytes}.`,
    );
  }
}

function writeEntry(): void {
  validateLine(ENTRY_LINE);
  const primaryPath = resolveOutputPath();
  try {
    writeEntryFile(primaryPath);
  } catch {
    writeEntryFile(fallbackOutputPath());
  }
}

writeEntry();
