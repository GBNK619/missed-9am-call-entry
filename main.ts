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
}

function writeEntry(): void {
  validateLine(ENTRY_LINE);
  const primaryPath = resolveOutputPath();
  try {
    mkdirSync(dirname(primaryPath), { recursive: true });
    writeFileSync(primaryPath, ENTRY_LINE, "utf8");
  } catch {
    const fallbackPath = fallbackOutputPath();
    mkdirSync(dirname(fallbackPath), { recursive: true });
    writeFileSync(fallbackPath, ENTRY_LINE, "utf8");
  }
}

writeEntry();
