import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

const example = `\
Seed: abcde
Password start: 60
Password length: 8
`;

describe('day 08 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe('dceacbed');
  });

  // Skipped due to taking ~70s
  it.skip('part 2', () => {
    expect(part2(example)).toBe('edebcaac');
  }, 100000);
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 08 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe('stnqtjcnqfwjcnsn');
  });

  // Skipped due to taking ~70s
  it.skip('part 2', () => {
    expect(part2(input!)).toBe('stfwncjtqstfwjcq');
  }, 100000);
});
