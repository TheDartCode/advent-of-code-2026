/**
 * Download input.txt for every scaffolded day that doesn't have one yet.
 *
 *   npm run inputs
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, dayDir, downloadInput, fail, loadEnv } from './shared';

loadEnv();
if (!process.env.AOC_SESSION) fail('AOC_SESSION not set in .env — see .env.example');

const days = readdirSync(join(ROOT, 'src', 'days'))
  .map((name) => /^day(\d{2})$/.exec(name)?.[1])
  .filter((d): d is string => d !== undefined)
  .map(Number)
  .sort((a, b) => a - b);

const missing = days.filter((day) => !existsSync(join(dayDir(day), 'input.txt')));
if (missing.length === 0) {
  console.log('All days already have an input.txt');
  process.exit(0);
}

let failed = 0;
for (const [i, day] of missing.entries()) {
  // Be gentle with the AoC servers.
  if (i > 0) await new Promise((resolve) => setTimeout(resolve, 1000));
  const inputPath = join(dayDir(day), 'input.txt');
  try {
    writeFileSync(inputPath, await downloadInput(day));
    console.log(`fetch   ${relative(ROOT, inputPath)}`);
  } catch (err) {
    failed++;
    console.error(`error   day ${day}: ${(err as Error).message}`);
  }
}

if (failed) process.exit(1);
