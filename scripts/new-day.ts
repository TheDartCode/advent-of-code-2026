/**
 * Scaffold a new day and (if AOC_SESSION is set) download its input.
 *
 *   npm run new          -> today's day (in December)
 *   npm run new -- 5     -> day 5
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, YEAR, dayDir, loadEnv, pad, parseDay } from './shared';

loadEnv();
const day = parseDay(process.argv[2]);
const dir = dayDir(day);
mkdirSync(dir, { recursive: true });

const solution = `import { lines } from '../../utils';

function parse(input: string) {
  return lines(input);
}

export function part1(input: string): number {
  const data = parse(input);
  return 0;
}

export function part2(input: string): number {
  const data = parse(input);
  return 0;
}
`;

const test = `import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

// Paste the example from the puzzle text. The backslash right after the
// opening backtick avoids a leading newline.
const example = \`\\
\`;

describe('day ${pad(day)} — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe(undefined); // TODO: expected example answer
  });

  it.skip('part 2', () => {
    expect(part2(example)).toBe(undefined); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

// Remove .skip and fill in your accepted answers to guard against regressions.
describe.skipIf(!input)('day ${pad(day)} — real input', () => {
  it.skip('part 1', () => {
    expect(part1(input!)).toBe(undefined);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
`;

function writeIfMissing(path: string, content: string): void {
  const rel = relative(ROOT, path);
  if (existsSync(path)) {
    console.log(`skip    ${rel} (exists)`);
    return;
  }
  writeFileSync(path, content);
  console.log(`create  ${rel}`);
}

writeIfMissing(join(dir, 'index.ts'), solution);
writeIfMissing(join(dir, 'index.test.ts'), test);

const inputPath = join(dir, 'input.txt');
if (existsSync(inputPath)) {
  console.log(`skip    ${relative(ROOT, inputPath)} (exists)`);
} else if (!process.env.AOC_SESSION) {
  console.log('note    AOC_SESSION not set in .env — save your input to input.txt manually');
} else {
  const res = await fetch(`https://adventofcode.com/${YEAR}/day/${day}/input`, {
    headers: {
      Cookie: `session=${process.env.AOC_SESSION}`,
      'User-Agent': process.env.AOC_USER_AGENT || 'advent-of-code-2026 TypeScript input fetcher',
    },
  });
  if (res.ok) {
    writeFileSync(inputPath, await res.text());
    console.log(`fetch   ${relative(ROOT, inputPath)}`);
  } else {
    console.error(`error   could not download input: ${res.status} ${(await res.text()).trim()}`);
  }
}

console.log(`\nPuzzle: https://adventofcode.com/${YEAR}/day/${day}`);
console.log(`Test:   npm run test:watch -- day${pad(day)}`);
console.log(`Run:    npm run day -- ${day}`);
