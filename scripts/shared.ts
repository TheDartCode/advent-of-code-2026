import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const YEAR = 2026;
export const ROOT = join(import.meta.dirname, '..');

export function loadEnv(): void {
  const envPath = join(ROOT, '.env');
  if (existsSync(envPath)) process.loadEnvFile(envPath);
}

/** Parse a day from argv, defaulting to today's date during December. */
export function parseDay(arg: string | undefined): number {
  let day: number;
  if (arg === undefined) {
    const now = new Date();
    if (now.getMonth() !== 11) fail('No day given and it is not December. Usage: <command> <day>');
    day = now.getDate();
  } else {
    day = Number(arg);
  }
  if (!Number.isInteger(day) || day < 1 || day > 25) fail(`Invalid day: ${arg}`);
  return day;
}

export const pad = (day: number): string => String(day).padStart(2, '0');

export const dayDir = (day: number): string => join(ROOT, 'src', 'days', `day${pad(day)}`);

export function fail(message: string): never {
  console.error(message);
  process.exit(1);
}
