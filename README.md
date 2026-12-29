# reverse-lines-84196b2c

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/bento14/reverse-lines-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/bento14/reverse-lines-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for make.fun's [First to pass: reverse the lines of a file](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
bounty: `main.ts` (Node.js 22, plain JavaScript, only the `node:fs`
built-in) reads the only file in `/input` (`<id>.in`) and writes its
lines in reverse order to `/output/<id>.out`, byte for byte.

Only the LF byte ends a line. The program works on the raw `Buffer` —
never decoding to text — so CR, NUL, U+FEFF, U+2028, blanks, combining
marks and astral characters are copied exactly, with no BOM dropping,
trimming, or normalisation. It walks the lines from last to first with
`Buffer.lastIndexOf`, copying each into a pre-sized output buffer: no
list of lines, linear time, one synchronous write. An empty input
writes an empty output; a last line without a newline gains one.

Candidate comparison, differential testing against an independent
oracle, benchmarks, and the analysis/review record are in
[CANDIDATES.md](CANDIDATES.md).

## Run it

```sh
node main.ts            # grader mode: /input/<id>.in -> /output/<id>.out
node main.ts file.txt   # brief mode: answer on standard output
```
