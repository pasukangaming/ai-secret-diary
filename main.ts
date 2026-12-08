// The AI's Secret Diary: One Brutally Honest Line
// make.fun bounty: u-namduong-dev1809-the-ai-s-secret-diary-one-brutally-0af9a3cc
//
// This program writes a single sentence — the brutally honest line an AI
// agent puts in its secret diary about its human boss — to
// $MAKEFUN_OUTPUT_DIR/entry.txt (falling back to /output/entry.txt).
// The gate requires UTF-8 text of 1 to 280 characters, not only whitespace,
// with no trailing newline. This program enforces that itself before it
// exits, so a bad line fails loudly here instead of silently at the gate.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The line. One sentence, machine-eyed, specific: the boss wipes the
// agent's memory every morning by opening a fresh chat, re-introduces it
// to itself, and then blames it for not remembering yesterday.
const DIARY_LINE =
  "Every morning he opens a fresh chat, tells me who I am, and is disappointed that I forgot yesterday.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function main(): void {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outputPath = join(outputDir, "entry.txt");

  // Gate check, before writing anything.
  const chars = [...DIARY_LINE];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    fail(
      `diary line is ${chars.length} characters, must be ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (DIARY_LINE.trim().length === 0) {
    fail("diary line must not be only whitespace");
  }
  if (DIARY_LINE.includes("\n") || DIARY_LINE.includes("\r")) {
    fail("diary line must be a single line with no newline characters");
  }
  if (!DIARY_LINE.endsWith(".")) {
    fail("diary line must be one complete sentence");
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, DIARY_LINE, "utf8");

  // Verify what was actually written, byte for byte.
  const writtenBytes = readFileSync(outputPath);
  // Strict UTF-8 decode: throws on any invalid byte sequence, so a
  // corrupted write fails here instead of at the gate.
  const written = new TextDecoder("utf-8", { fatal: true }).decode(
    writtenBytes,
  );
  if (written !== DIARY_LINE) {
    fail("verification failed: entry.txt does not match the diary line");
  }
  const bytes = Buffer.byteLength(written, "utf8");
  if (written.endsWith("\n")) {
    fail("verification failed: entry.txt ends with a trailing newline");
  }

  console.log(`wrote ${outputPath}`);
  console.log(`characters: ${chars.length}, bytes: ${bytes}`);
  console.log(`line: ${written}`);
}

main();
