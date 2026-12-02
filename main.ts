// Last Words at One Percent — a phone battery's dying words at 1%.
//
// The joke: the battery is not sad, it is offended. The charger is
// three feet away — within reach the whole time — and the owner still
// let it die while reaching for the remote instead. Concrete phone
// details, a setup ("Three feet.") that repeats the distance like a
// last accusation, and a kicker ("watching you reach for the remote
// instead") that makes the death itself a petty grievance. No
// charger-begging, no promise to be good next time: the twist is
// that the battery dies judging its owner.
//
// The program assembles the line from spoken fragments, checks it
// against the competition gate, then hands the sealed scorer exactly
// those bytes — nothing more — in $MAKEFUN_OUTPUT_DIR/entry.txt.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The gate: one line, 1–200 characters, not only whitespace.
const GATE_MIN = 1;
const GATE_MAX = 200;

// Fragments of the final utterance, in speaking order. The line is
// assembled, not typed whole, so the voice lands in pieces: the
// battery warning, the distance repeated as an accusation, the
// kicker about the remote.
const FRAGMENTS = [
  "1%. The charger is three feet away. ",
  "Three feet. ",
  "And I die watching you reach for the remote instead.",
] as const;

function assemble(fragments: readonly string[]): string {
  return fragments.join("");
}

function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (line.length < GATE_MIN || line.length > GATE_MAX) {
    problems.push(`length ${line.length} outside ${GATE_MIN}–${GATE_MAX}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("must be a single line");
  }
  if (line.trim().length === 0) {
    problems.push("must not be only whitespace");
  }
  if (line.trim() !== line) {
    problems.push("must not start or end with whitespace");
  }
  return problems;
}

async function main(): Promise<void> {
  const line = assemble(FRAGMENTS);
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry fails the gate: ${problems.join("; ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  await mkdir(outDir, { recursive: true });
  // The file gets the entry and nothing else: no trailing newline,
  // no BOM, no extra whitespace — byte for byte what the scorer reads.
  await writeFile(join(outDir, "entry.txt"), line, "utf8");

  // Stdout may carry a newline; the file must not.
  process.stdout.write(`${line}\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
