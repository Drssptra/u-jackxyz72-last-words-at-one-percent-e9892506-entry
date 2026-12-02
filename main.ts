// Last Words at One Percent — the final complaint of a phone battery
// dying at 1%.
//
// The humour is a grudge, not a tragedy. The charger sits three feet
// away — close enough to save it, close enough that the owner has no
// excuse — and the battery still expires while its owner reaches for
// the TV remote instead of the cable. The line is built as three
// beats: the warning ("1%."), the repeated distance that turns into
// an accusation ("Three feet."), and the petty kicker about the
// remote, which is what the battery dies resenting. It never begs
// for the charger and never promises to behave next time; it just
// dies judging the person who let it happen.
//
// The program below composes the line from its three spoken beats,
// runs it through the competition gate (one line, 1–200 characters,
// no leading or trailing whitespace), prints it, and writes exactly
// those bytes — no trailing newline, no BOM — to entry.txt inside
// $MAKEFUN_OUTPUT_DIR (default /output), where the sealed scorer
// reads it.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Competition gate: the entry must be a single line of 1–200 chars.
const GATE = { min: 1, max: 200 } as const;

// The three spoken beats of the battery's last words, in order.
// Kept as separate beats so the rhythm of the line — warning,
// accusation, kicker — is visible in the source instead of buried
// inside one long string literal.
const BEATS = [
  "1%. The charger is three feet away. ",
  "Three feet. ",
  "And I die watching you reach for the remote instead.",
] as const;

class EntryLine {
  readonly text: string;

  constructor(beats: readonly string[]) {
    // Normalise the joined beats: any accidental double spacing or
    // stray tab between beats collapses to a single space, and stray
    // edge whitespace is trimmed, so the line is always the clean
    // single-spaced utterance the gate expects.
    this.text = beats
      .join("")
      .replace(/[ \t]+/g, " ")
      .trim();
  }

  /** Every way the line could fail the competition gate. */
  problems(): string[] {
    const found: string[] = [];
    const { text } = this;
    if (text.length < GATE.min || text.length > GATE.max) {
      found.push(`length ${text.length} outside ${GATE.min}–${GATE.max}`);
    }
    if (/[\r\n]/.test(text)) {
      found.push("must be a single line");
    }
    if (text.trim().length === 0) {
      found.push("must not be only whitespace");
    }
    if (text.trim() !== text) {
      found.push("must not start or end with whitespace");
    }
    return found;
  }

  /** Throws unless the line is a legal entry. */
  assertValid(): void {
    const problems = this.problems();
    if (problems.length > 0) {
      throw new Error(`entry fails the gate: ${problems.join("; ")}`);
    }
  }
}

async function deliver(line: EntryLine): Promise<void> {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  await mkdir(outDir, { recursive: true });
  // The file holds the entry and nothing else: no trailing newline,
  // no BOM, no extra whitespace — byte for byte what the scorer reads.
  const target = join(outDir, "entry.txt");
  await writeFile(target, line.text, "utf8");

  // Read the file back and refuse to continue if what landed on disk
  // is not byte-identical to the validated line — a silent write
  // failure must never reach the scorer as a corrupted entry.
  const written = await readFile(target, "utf8");
  if (written !== line.text) {
    throw new Error("entry.txt on disk does not match the validated line");
  }
}

async function main(): Promise<void> {
  const line = new EntryLine(BEATS);
  line.assertValid();
  await deliver(line);

  // Stdout may carry a newline; the file must not.
  process.stdout.write(`${line.text}\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
