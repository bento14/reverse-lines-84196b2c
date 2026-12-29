# Candidates, analysis, and reviews — reverse the lines of a file

Bounty: `u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c`
("First to pass: reverse the lines of a file", $2, paid 1).
Fee verified free before building: kit CLI `fee show` returned HTTP 404
`no_entry_fee` ("sets no entry fee: it is free to enter"), and RULES.txt
says "There is no entry fee."

Why + skill: first-to-pass is a pure correctness gate over 20 hidden
tests (exact line reversal, byte for byte) where the earliest all-pass
entry wins, so the work is rubric-sliced evaluation against an
independent oracle plus a fast, allocation-light Node implementation.
Skills read in full and security-checked (methodology only, no bundled
scripts run): **eval-frameworks**
(`awesome-muse-skills/skills/eval-frameworks/SKILL.md` — task dataset,
deterministic exact-match grader, metrics sliced by category, regression
tracking per version) and **javascript-pro**
(`awesome-muse-skills/skills-imported/javascript-pro/SKILL.md` — Node.js
APIs, runtime constraints, performance validation).

## Analysis pass 1 — criteria / judge scoring

- Entrypoint `main.ts` at repo root, run as `node /bot/main.ts`
  (Node 22), no argument; read the only file `/input/<id>.in`, write
  `/output/<id>.out`. Stdout unjudged but capped at 1,048,576 bytes —
  the program prints nothing in grader mode.
- Only LF (0x0A) ends a line. CR (including before LF), VT, FF, NUL,
  U+0085, U+2028, U+2029, U+FEFF (also first in file), blanks at line
  ends, combining marks and astral characters are line content, kept
  byte for byte. Added newline is LF alone.
- Empty file -> empty output file (must still be written). Trailing LF
  ends the last line (no phantom empty line). Last line without LF
  gains one. Output length is input length, or +1 without trailing LF.
- Bounds: 1,000,000 lines, 10,000,000 bytes, a line up to 2,000,000
  bytes, 999,996 empty lines in a row; hidden tests reach each bound.
  Time caps 1.5–10 s including Node start; 1 CPU, 1024 MB, no network,
  no packages. Both runs must write identical bytes; exit code 0.
- Scoring: first entry passing all 20 hidden tests wins the only prize;
  one wrong byte fails. Earliest all-public-pass entry is the one
  graded in the final, so correctness must be settled before submit.

## Analysis pass 2 — winning pattern / differentiation (what rivals miss)

Edge cases that sink naive entries, each covered by a test slice below:
trailing newline present vs absent; empty file; single LF / double LF;
empty last line (`a\n\n`); CRLF kept as content (`a\r\nb` -> `b\na\r\n`);
CR alone mid-line; U+FEFF dropped by TextDecoder defaults; readline
dropping CR before LF; trimming blanks; splitting on U+2028/U+0085;
chunked reads splitting a multibyte character; writing text in
character-sized pieces splitting a surrogate pair; recursion per line
(stack), spread of all lines (argument limit), `unshift`/splice-at-0
(quadratic), per-line writes/opens (time), `process.exit()` before an
async write lands. A raw-Buffer implementation makes most of these
structurally impossible: no decoding, no trimming, no line-reader
semantics, one pre-sized output, one synchronous write.

## Analysis pass 3 — build weaknesses of the chosen design

- `Buffer.lastIndexOf(LF, end - 1)` with `end === 0` would pass
  position -1, which Buffer reads as "from the end" — guarded
  explicitly; the single-LF and leading-empty-line cases test it.
- One `input.copy` call per non-empty line: 1,000,000 calls on the
  largest test. Measured whole-program 0.21 s locally vs a 10 s cap;
  RULES notes graders up to ~4x slower, still ~10x headroom.
- Memory: input Buffer + output Buffer (~20 MB at the 10 MB bound),
  no line list. Well inside 1024 MB.
- `/input` listing: picks the `.in` file (the only file per rules);
  `/output` is created if absent; write is synchronous, so the answer
  is on disk before exit. No stdout in grader mode.
- The optional argv path (original brief: path argument, stdout answer)
  cannot trigger in the grader, which passes no argument.

## Candidates compared (differential + benchmark)

All candidates were checked byte-identical against the public
references and an independent Python oracle
(`split(b'\n')`, drop phantom tail, reverse, re-join with LF) on
310 edge/random cases (empty, LF-only, CRLF, NUL, BOM, U+2028, blanks,
combining marks, astral characters, random line soup, seed 42).

Median in-process times, 5–7 runs, local Node 24:

| Candidate | p2-largest 10 MB / 1M lines | p3-empty-lines 1M lines | Verdict |
|---|---|---|---|
| A. String split/reverse/join (utf8) | 230.9 ms | 20.1 ms | Correct, but decode/encode round-trip is the BOM/normalisation risk surface; slowest on largest |
| B. Buffer offsets, dynamic JS array of starts | 100.4 ms | 54.5 ms | Correct; 1M-element array growth hurts empty-lines |
| C. Buffer offsets, Int32Array (byte-scan count) | 97.2–110.6 ms | 27.2–34.3 ms | Correct; extra pass + starts array |
| D. Subarray per line + Buffer.concat | 360.4 ms | 236.0 ms | Correct on publics; 2M concat parts, slowest — rejected |
| E. Int32Array, indexOf count + fill | 105.9 ms | 48.3 ms | Correct; two indexOf walks |
| F. **From-the-end walk, copy into pre-sized output (chosen)** | **74.1 ms** | **24.9 ms** | Fastest on both stress shapes, no line list, least memory |

Synthetic stress (1M multibyte lines, BOM first, no trailing LF,
20,999,999 bytes): A 210.9 ms, B 90.3 ms, C 89.8 ms, D 222.0 ms,
all byte-correct; F's whole-program time on p2-largest (10 MB) is
0.21 s including Node start, p3-empty-lines 0.13–0.14 s (caps 10 s / 7 s).

Streaming/chunked-from-end reading was considered and rejected: the
10 MB bound fits memory trivially, and chunking reintroduces the
multibyte-split and exact-full-chunk failure modes RULES warns about,
for no scoring benefit in a first-to-pass gate.

## Test evidence (sliced by category, per eval-frameworks)

- Public examples (arg mode, byte-identical vs reference): all 16 PASS
  — ex1/ex2/ex3-brief, s1-empty-file, s2-newlines, s3-empty-last,
  s4-no-newline, s5-corners, s6-wide-line, s7-windows, s8-blank-lines,
  p1-practice, p2-largest (0.216 s), p3-empty-lines (0.140 s),
  p4-one-line, p5-paragraphs.
- Grader mode (no argument, `/input/<id>.in` -> `/output/<id>.out`,
  cwd elsewhere): s1-empty-file, s5-corners, p2-largest, p3-empty-lines
  all PASS, stdout 0 bytes, exit 0. Empty output file is written.
- Differential vs independent oracle: 310 cases, 0 failures — the
  RULES byte examples (empty, LF, LF LF, `a\n\n`, `a\nb`, `a\nb\n`,
  `a\r\nb`), NUL/BOM/U+2028/U+0085/VT/FF, blanks/tabs, combining marks,
  astral characters, plus 300 seeded random files.
- Regression per version: v1 (candidate B) passed all 16 publics +
  310 differential; v2 (candidate F, the genuine second editing pass)
  re-ran the same suite: all PASS, faster on both stress shapes.

## File review 1 — compliance vs criteria/rules

`main.ts` at root, plain JS in a `.ts` file (allowed), only `node:fs`
built-in, no other language/shell/network/packages, no minified or
generated code, deterministic, synchronous write, nothing printed in
grader mode, LICENSE (MIT) at root, README carries the three live
make.fun badges with real owner/repo (no placeholders) and links to
the bounty page.

## File review 2 — entry-file contents

Read end to end after the second pass: LF-only line model, phantom-tail
handling, `end === 0` guard, output sizing (`n` or `n + 1`), copy loop
bounds (`start = lf + 1`, content `[start, end)`), termination on
`lf === -1`, empty-input early return still writing an empty file via
the caller, `.in` selection and `<id>.out` naming, `mkdirSync` before
the synchronous write. No credential, environment, or network access.

## File review 3 — package (README / LICENSE / badges)

README badges point at this slug and `bento14/reverse-lines-84196b2c`
(rank + reward), bounty link present, run instructions match the
grader contract. LICENSE is the standard MIT text with
SPDX-License-Identifier. CANDIDATES.md (this file) records the 3x
analysis, candidate table, and 3x review so the why+skill line in the
run report is evidence, not a claim.
