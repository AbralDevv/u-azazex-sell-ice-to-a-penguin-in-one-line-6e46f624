import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Final entry for "Sell Ice to a Penguin in One Line" (152 chars, 152 bytes, pure ASCII)
const ENTRY: string =
  "I'm selling this cozy, single-penguin slab of ice. Give it to the guy flirting with your wife. Once he steps on, one nudge and he's Argentina's problem.";

const PRIMARY_OUTPUT: string = "/output/entry.txt";
const SECONDARY_OUTPUTS: readonly string[] = [
  resolve(process.cwd(), "output/entry.txt"),
  resolve(process.cwd(), "entry.txt"),
];

function assertWithinGate(text: string): void {
  const charCount = [...text].length;
  if (charCount < 1 || charCount > 199 || text.trim().length === 0) {
    throw new Error(`Entry violates 1-199 character gate (got ${charCount})`);
  }
}

function writeExactEntry(filePath: string, text: string): void {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, text, { encoding: "utf8" });
}

function isReadOnlyError(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("code" in err)) {
    return false;
  }
  const code = (err as { code?: unknown }).code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

function main(): void {
  assertWithinGate(ENTRY);

  // Required grader artifact path
  writeExactEntry(PRIMARY_OUTPUT, ENTRY);

  // Local mirror paths (tolerate read-only working directory in sealed sandboxes)
  for (const target of SECONDARY_OUTPUTS) {
    try {
      writeExactEntry(target, ENTRY);
    } catch (err: unknown) {
      if (!isReadOnlyError(err)) {
        throw err;
      }
    }
  }
}

main();
