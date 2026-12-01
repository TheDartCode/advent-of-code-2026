/**
 * Run a day's solution against its input.txt and print the answers with timings.
 *
 *   npm run day            -> today's day (in December)
 *   npm run day -- 5       -> day 5, both parts
 *   npm run day -- 5 2     -> day 5, part 2 only
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readInput } from '../src/utils/input';
import { dayDir, fail, pad, parseDay } from './shared';

type Solution = { part1?: (input: string) => unknown; part2?: (input: string) => unknown };

const day = parseDay(process.argv[2]);
const onlyPart = process.argv[3] ? Number(process.argv[3]) : undefined;
const dir = dayDir(day);
const entry = join(dir, 'index.ts');

if (!existsSync(entry)) fail(`Day ${day} not found. Create it with: npm run new -- ${day}`);
if (!existsSync(join(dir, 'input.txt'))) fail(`Missing ${join(dir, 'input.txt')}`);

const solution = (await import(pathToFileURL(entry).href)) as Solution;
const input = readInput(dir);

console.log(`Day ${pad(day)}`);
for (const part of [1, 2] as const) {
  if (onlyPart && onlyPart !== part) continue;
  const fn = solution[`part${part}`];
  if (!fn) continue;
  const start = performance.now();
  const answer = fn(input);
  const ms = performance.now() - start;
  console.log(`  Part ${part}: ${String(answer).padEnd(20)} (${ms.toFixed(2)} ms)`);
}
