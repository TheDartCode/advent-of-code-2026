import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Strip trailing newlines/whitespace but keep leading whitespace (it can be significant). */
export function clean(input: string): string {
  return input.replace(/\r\n/g, '\n').trimEnd();
}

/** Read `input.txt` from a day's directory. Pass `import.meta.dirname`. */
export function readInput(dir: string, file = 'input.txt'): string {
  return clean(readFileSync(join(dir, file), 'utf8'));
}

/** git-crypt prefixes encrypted files with this header (present in clones that haven't run `git-crypt unlock`). */
const GIT_CRYPT_HEADER = Buffer.from('\0GITCRYPT\0');

/** Like `readInput`, but returns `undefined` if the file is missing or still encrypted (e.g. in CI). */
export function tryReadInput(dir: string, file = 'input.txt'): string | undefined {
  const path = join(dir, file);
  if (!existsSync(path)) return undefined;
  const raw = readFileSync(path);
  if (raw.subarray(0, GIT_CRYPT_HEADER.length).equals(GIT_CRYPT_HEADER)) return undefined;
  return clean(raw.toString('utf8'));
}

/** Split into lines. */
export function lines(input: string): string[] {
  return clean(input).split('\n');
}

/** Split into blank-line separated blocks. */
export function blocks(input: string): string[] {
  return clean(input).split(/\n\s*\n/);
}

/** Extract every (optionally negative) integer in a string. */
export function ints(s: string): number[] {
  return (s.match(/-?\d+/g) ?? []).map(Number);
}

/** Extract every non-negative integer (treats `-` as a separator, e.g. ranges like `3-7`). */
export function uints(s: string): number[] {
  return (s.match(/\d+/g) ?? []).map(Number);
}

/** Parse into a 2D array of characters: grid[row][col]. */
export function charGrid(input: string): string[][] {
  return lines(input).map((line) => [...line]);
}

/** Parse a grid of single digits. */
export function digitGrid(input: string): number[][] {
  return lines(input).map((line) => [...line].map(Number));
}
