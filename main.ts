// One Word From Your Ex — make.fun entry
// Competition: u-brave-eagle-12-one-word-from-your-ex-cfd97ba2
// The program emits exactly one word, the word the entrant's ex would
// use to describe them, and nothing else. Node 22, standard library
// only. The run is fully deterministic: no network, no clock, no
// random numbers, no input files. The same bytes come out every time.
//
// The word: Knockoff.
// She did not call me cheap, or fake, or a liar. She called me the
// copy. A knockoff is not the real thing pretending to be something
// else by accident — it is a copy that knows it is a copy, sold
// beside the original, and everybody can tell at a glance. That is
// the sting: the "real thing" was somebody else, and I was the
// version you buy when you cannot have him. It lands in one beat,
// needs no explanation, and no near-synonym keeps the edge —
// "fake" is only an insult, "copy" is only a fact, but "knockoff"
// is both at once, and it is funny because it is painfully true.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The single word this entry submits. Eight letters, one token.
const WORD = "Knockoff";

// Gate from RULES.txt: the sealed scorer accepts UTF-8 text of
// 1 to 24 characters that is not only whitespace. One word means
// one alphabetic token with no space, hyphen or punctuation in it.
const MIN_CHARS = 1;
const MAX_CHARS = 24;
const SINGLE_WORD = /^[A-Za-z]+$/;

// How many code points a string holds. Spreading a string iterates
// its code points, so a character outside the BMP counts as one.
function countChars(text: string): number {
  return [...text].length;
}

function checkWord(word: string): void {
  const chars = countChars(word);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `word is ${chars} characters, outside the 1-24 gate`,
    );
  }
  if (word.trim().length === 0) {
    throw new Error("word is only whitespace");
  }
  if (/\s/.test(word)) {
    throw new Error("word contains whitespace, so it is not one word");
  }
  if (!SINGLE_WORD.test(word)) {
    throw new Error("word must be a single alphabetic token");
  }
}

function outputFile(): string {
  // The grader sets MAKEFUN_OUTPUT_DIR; locally it can point at a
  // scratch directory. Without it, fall back to the competition's
  // required path, /output/entry.txt.
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (dir.trim().length === 0) {
    throw new Error("MAKEFUN_OUTPUT_DIR is set but empty");
  }
  return join(dir, "entry.txt");
}

function run(): void {
  checkWord(WORD);
  const target = outputFile();
  const parent = join(target, "..");
  mkdirSync(parent, { recursive: true });
  // The output directory must really be a directory: if a stray
  // file sits where the directory should be, fail now with a clear
  // message instead of a confusing write error below.
  if (!statSync(parent).isDirectory()) {
    throw new Error(`output parent is not a directory: ${parent}`);
  }
  // Write the word and nothing else: no trailing newline, no BOM,
  // no extra whitespace. The file must be exactly these 8 bytes.
  writeFileSync(target, WORD, { encoding: "utf8" });
  const back = readFileSync(target, "utf8");
  if (back !== WORD) {
    throw new Error("round-trip failed: file bytes differ from the word");
  }
  // Byte-level check as well: decode can hide a stray BOM or a
  // combining mark, but the raw bytes cannot. The file must be
  // exactly the UTF-8 encoding of the word, byte for byte.
  const raw = readFileSync(target);
  if (!raw.equals(Buffer.from(WORD, "utf8"))) {
    throw new Error("round-trip failed: raw file bytes differ");
  }
  if (back.endsWith("\n") || back.endsWith("\r")) {
    throw new Error("file ends with a newline");
  }
  checkWord(back);
  console.log(`word: ${back}`);
  console.log(`characters: ${countChars(back)}`);
  console.log(`bytes: ${Buffer.byteLength(back, "utf8")}`);
  console.log(`wrote: ${target}`);
}

// Fail loudly and with a non-zero exit code on any gate violation,
// so a bad entry never silently passes as a successful run.
try {
  run();
} catch (error) {
  console.error(`error: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
