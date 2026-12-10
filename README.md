# Advent of Code 2026

Solutions to [Advent of Code 2026](https://adventofcode.com/2026) in TypeScript, run with
[tsx](https://tsx.is) and tested with [Vitest](https://vitest.dev).

## Setup

```sh
nvm use          # Node 24, see .nvmrc
npm install
cp .env.example .env   # optional: add your AoC session cookie to auto-download inputs
```

## Daily workflow

```sh
npm run new -- 3          # scaffold src/days/day03 (+ download input.txt if AOC_SESSION is set)
npm run test:watch -- day03   # TDD against the puzzle example
npm run day -- 3          # run both parts on your real input, with timings
npm run day -- 3 2        # run only part 2
npm run inputs            # download input.txt for every existing day that lacks one
```

Without a day argument, `new` and `day` use today's date (December only).

## Layout

```
src/
  days/
    day01/
      index.ts         # export part1(input) and part2(input)
      index.test.ts    # example tests + regression tests on your real answers
      input.txt        # your puzzle input (encrypted with git-crypt)
  utils/               # parsing, grid and math helpers (import from '../../utils')
scripts/
  new-day.ts           # scaffolder / input downloader
  run-day.ts           # runner
  fetch-inputs.ts      # downloads all missing inputs
```

## Scripts

| Command              | What it does                            |
| -------------------- | --------------------------------------- |
| `npm test`           | Run all tests once                      |
| `npm run test:watch` | Watch mode (add a filter, e.g. `day03`) |
| `npm run typecheck`  | Type-check with `tsc`                   |
| `npm run format`     | Format with Prettier                    |
| `npm run check`      | Typecheck + format check + tests        |

Puzzle inputs are not shared publicly, as [requested by the AoC author](https://adventofcode.com/2026/about).
They are committed encrypted with [git-crypt](https://github.com/AGWA/git-crypt), so they read as binary on GitHub.
After cloning, run `git-crypt unlock /path/to/aoc.git-crypt-key` to decrypt them.
Tests on real input are skipped automatically when `input.txt` is missing (or still encrypted).
