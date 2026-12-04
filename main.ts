// Bitcoin Price Call: One Number, One Case — entry program.
//
// Writes a single BTC/USD price forecast for 21:00 WIB (14:00 UTC) on
// 5 December 2026 to entry.txt inside the output directory the grader
// provides. The output directory comes from MAKEFUN_OUTPUT_DIR when it is
// set (the grader's /output mount); otherwise it falls back to a
// repo-relative output/ directory for local runs.
//
// The forecast is one plain line: a specific price, the target hour, and
// a tight rationale. No trailing newline, so the file is byte-identical
// on every run.

import { mkdirSync, writeFileSync, chmodSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The forecast: a definite call on BTC/USD for 21:00 WIB, 5 Dec 2026.
// After the -11% flush to $50,900 cleared $2.6B of weak longs, buyers
// stepped in near $52,500; an oversold bounce to the $55-56k shelf is
// the likely path, while the quantum-warning selloff caps a run back
// to $59k. A break of $50,900 opens $48,000.
const FORECAST: string =
  "BTC: $55,800 at 21:00 WIB on 5 Dec 2026. The -11% flush to $50,900 cleared $2.6B of weak longs and buyers stepped in at $52,500; an oversold bounce to the $55-56k shelf is the likely path, but the quantum selloff caps a run to $59k. Break of $50,900 opens $48,000.";

// The gate allows 1 to 280 characters of UTF-8 text, not only whitespace.
const MIN_LENGTH: number = 1;
const MAX_LENGTH: number = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  const trimmed: string = FORECAST.trim();

  if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
    fail(
      `forecast must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${trimmed.length}`,
    );
  }
  if (trimmed.includes("\n") || trimmed.includes("\r")) {
    fail("forecast must be a single line");
  }

  // Resolve the output directory: the grader's mount when provided, else
  // a repo-relative output/ directory. Only entries inside it are created;
  // the directory itself is never removed or re-permissioned.
  const envDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  const outDir: string =
    envDir !== undefined && envDir.length > 0
      ? resolve(envDir)
      : resolve(process.cwd(), "output");

  mkdirSync(outDir, { recursive: true, mode: 0o755 });

  const entryPath: string = join(outDir, "entry.txt");
  writeFileSync(entryPath, trimmed, { encoding: "utf8", mode: 0o644 });
  chmodSync(entryPath, 0o644);

  // Read the file back and verify it holds exactly the forecast: a
  // silent short write or a stray byte would otherwise reach the
  // grader unseen.
  const written: string = readFileSync(entryPath, { encoding: "utf8" });
  if (written !== trimmed) {
    fail(
      `entry.txt mismatch after write: expected ${trimmed.length} characters`,
    );
  }

  console.log(`wrote ${trimmed.length} characters to ${entryPath}`);
}

main();
