import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The sealed gate: entry.txt must be UTF-8 text of 1 to 80 characters,
// not only whitespace, and a single sentence.
const MAX_CHARS = 80;
const ENTRY_FILE = "entry.txt";
const FORTUNE_FILE = "fortune.txt";

function loadFortune(): string {
  // Resolve the fortune text relative to this script file, never process.cwd().
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const text = readFileSync(join(scriptDir, FORTUNE_FILE), "utf8").trim();
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(
      `fortune must be 1-${MAX_CHARS} characters, got ${text.length}`,
    );
  }
  if (text.includes("\n")) {
    throw new Error("fortune must be a single line");
  }
  return text;
}

function main(): void {
  const fortune = loadFortune();
  // Write only to $MAKEFUN_OUTPUT_DIR (default /output). Never write into
  // the script's own directory and never remove the output directory.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, ENTRY_FILE), fortune, "utf8");
}

main();
