// Reverse the lines of a file, byte for byte.
//
// Only the LF byte (0x0A) ends a line. Every other byte -- CR, VT, FF,
// NUL, the UTF-8 bytes of U+0085 / U+2028 / U+2029 / U+FEFF, combining
// marks, astral characters -- is ordinary line content and is copied
// exactly. Working on the raw Buffer (never decoding to text) makes
// that guarantee structural: there is no decoder to drop a BOM, no
// normalisation, no surrogate pair to split, and no reader that treats
// CR LF specially.
//
// Line model (from RULES.txt):
//   - empty file            -> empty output (still written)
//   - a trailing LF ends the last line; no extra empty line follows it
//   - a last line without LF is still a line and gains an LF in output
//   - output is the lines in reverse order, each followed by one LF
//
// Grader contract: started with no argument, read the only file
// /input/<id>.in, write /output/<id>.out. If a path argument is given
// (the original brief), read that file and write the answer to stdout.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const LF = 0x0a;

function reverseLines(input) {
  const n = input.length;
  if (n === 0) return Buffer.alloc(0);

  // Output length: every input byte except the LFs that ended lines,
  // plus one LF after each output line. That equals n when the input
  // ends with LF, and n + 1 when it does not.
  const endsWithLf = input[n - 1] === LF;
  const out = Buffer.alloc(n + (endsWithLf ? 0 : 1));

  // Walk the lines from last to first, copying each straight into its
  // place in the pre-sized output. No list of lines is built, so
  // 1,000,000 lines cost no per-line allocation, and each lastIndexOf
  // scans only the line it is delimiting (native memchr), keeping the
  // whole pass linear. Candidate comparison and timings: CANDIDATES.md.
  //
  // `end` is the exclusive end of the current line's content. It
  // starts at n, or n - 1 when a trailing LF ends the last line (that
  // LF is a terminator, not the start of a further empty line). Each
  // step finds the LF before the line; when there is none, this is
  // the first line and the walk stops after copying it. The end === 0
  // case is a first line that is empty (input is LF, or starts with
  // LF and every later line has been emitted): lastIndexOf would be
  // given position -1, which Buffer treats as "from the end", so it
  // is guarded explicitly.
  let write = 0;
  let end = endsWithLf ? n - 1 : n;
  for (;;) {
    const lf = end === 0 ? -1 : input.lastIndexOf(LF, end - 1);
    const start = lf + 1;
    if (end > start) {
      input.copy(out, write, start, end);
      write += end - start;
    }
    out[write++] = LF;
    if (lf === -1) break;
    end = lf;
  }
  return out;
}

const argPath = process.argv[2];
if (argPath) {
  process.stdout.write(reverseLines(readFileSync(argPath)));
} else {
  const names = readdirSync("/input");
  const inName = names.find((name) => name.endsWith(".in")) ?? names[0];
  const id = inName.endsWith(".in") ? inName.slice(0, -3) : inName;
  const answer = reverseLines(readFileSync("/input/" + inName));
  mkdirSync("/output", { recursive: true });
  // Synchronous write: the answer is on disk before the program ends.
  writeFileSync("/output/" + id + ".out", answer);
}
